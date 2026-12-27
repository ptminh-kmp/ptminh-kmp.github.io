---
title: "AWS CLF-C02 Phần 8: Storage và Database"
description: "S3 storage class, EBS, EFS, FSx, AWS Backup, cùng RDS, Aurora, DynamoDB, ElastiCache, Redshift và DMS, giải thích cho kỳ thi CLF-C02."
published: 2027-01-09T01:00:00.000Z
draft: true
pubDate: 2027-01-09T01:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-08-storage-databases-vi
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - storage
  - databases
category: aws
lang: vi
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 8
  total: 10
---

Phần 7 nói về nơi code chạy và cách traffic đi tới đó. Phần này nói về nơi **dữ liệu** nằm. Câu hỏi về storage và database thuộc loại dễ đoán nhất trong đề: một tình huống ngắn, bốn dịch vụ, và một từ khóa lộ ra đáp án. Nắm được từ khóa là có điểm.

---

## Ba loại storage

Trước khi đi vào dịch vụ, hãy nắm ba loại storage. Phần lớn câu hỏi xoay quanh điểm này.

| Loại | Dữ liệu được tổ chức thế nào | Dùng điển hình | Dịch vụ AWS |
|------|------------------------------|----------------|-------------|
| **Object** | Cả file (object) kèm metadata, truy cập qua HTTP bằng key | Backup, data lake, media, static website | **Amazon S3** |
| **Block** | Các block thô, được OS format bằng file system | Ổ boot và database trên EC2 | **Amazon EBS**, instance store |
| **File** | Thư mục và file dùng chung, truy cập qua NFS hoặc SMB | Nội dung dùng chung cho nhiều server | **Amazon EFS**, **Amazon FSx** |

---

## Amazon S3

**Amazon Simple Storage Service (S3)** là object storage với dung lượng gần như không giới hạn.

- Dữ liệu lưu dưới dạng **object** trong **bucket**. Mỗi bucket nằm ở một Region bạn chọn.
- Một object có thể lớn tới **50 TB** (tăng từ 5 TB vào tháng 12/2025, tài liệu ôn thi cũ vẫn ghi 5 TB).
- S3 được thiết kế cho **độ bền 99.999999999% (11 số 9)**.
- Object mới được **mã hóa mặc định** bằng server-side encryption (SSE-S3). Bạn có thể chọn dùng key của AWS KMS thay thế.
- **S3 Block Public Access** giúp tránh vô tình để lộ bucket ra ngoài.
- Các tính năng khác cần nhận ra: **versioning** (giữ mọi phiên bản của object), **replication** sang bucket khác cùng Region hoặc khác Region, và **static website hosting**.

### Các S3 storage class

Mỗi class đánh đổi giữa giá lưu trữ, tốc độ truy cập, phí lấy dữ liệu và khả năng chịu lỗi. Chọn theo câu hỏi "bao lâu tôi đọc một lần, và cần lấy lại nhanh cỡ nào?"

| Storage class | Phù hợp cho | Ghi chú |
|---------------|-------------|---------|
| **S3 Standard** | Dữ liệu truy cập thường xuyên | Class mặc định, truy cập mili giây, không có phí lấy dữ liệu |
| **S3 Intelligent-Tiering** | Mẫu truy cập không rõ hoặc thay đổi | Tự chuyển object giữa các tier. Có phí monitoring nhỏ theo object, không có phí lấy dữ liệu |
| **S3 Standard-IA** | Ít truy cập, nhưng cần nhanh khi đọc | Truy cập mili giây, có phí lấy dữ liệu, tối thiểu 30 ngày |
| **S3 One Zone-IA** | Dữ liệu ít truy cập, có thể tạo lại | Chỉ lưu ở **một AZ**, rẻ hơn, mất nếu AZ đó mất |
| **S3 Express One Zone** | Độ trễ rất thấp, lượng request cao | Truy cập vài mili giây trong một AZ bạn chọn |
| **S3 Glacier Instant Retrieval** | Dữ liệu lưu trữ vẫn cần truy cập mili giây | Ví dụ mỗi quý đọc một lần. Tối thiểu 90 ngày |
| **S3 Glacier Flexible Retrieval** | Lưu trữ hiếm khi đọc, lấy lại trong vài phút đến vài giờ | Phải restore trước khi đọc. Tối thiểu 90 ngày |
| **S3 Glacier Deep Archive** | Lưu trữ dài hạn, chi phí thấp nhất | Lấy lại trong vài giờ. Tối thiểu 180 ngày |

Tất cả các class trên, trừ các class One Zone, đều lưu dữ liệu trên ít nhất ba AZ.

> **Mẹo thi:** "mẫu truy cập không rõ" là Intelligent-Tiering. "Chi phí thấp nhất, lấy lại trong 12 giờ là được, giữ 7 đến 10 năm để tuân thủ" là Glacier Deep Archive. "Dữ liệu dễ tạo lại, ít truy cập, rẻ nhất" là One Zone-IA.

### Lifecycle rule

**S3 Lifecycle** rule tự động chuyển và xóa object theo tuổi. Ví dụ:

1. Ngày 0: upload vào S3 Standard.
2. Sau 30 ngày: chuyển sang Standard-IA.
3. Sau 90 ngày: chuyển sang Glacier Flexible Retrieval.
4. Sau 7 năm: expire (xóa).

Trong ngân hàng, mẫu này rất hợp với sao kê, log giao dịch và bằng chứng audit: nóng trong vài tuần, sau đó hiếm khi đụng tới, nhưng phải giữ nhiều năm vì cơ quan quản lý yêu cầu.

---

## Block storage và file storage

### Amazon EBS

**Amazon Elastic Block Store (EBS)** cung cấp block volume gắn qua mạng cho EC2.

- Một volume nằm trong **một Availability Zone** và gắn vào instance cùng AZ, thường là một instance tại một thời điểm.
- Dữ liệu **tồn tại độc lập** với vòng đời của instance.
- Bạn chọn loại chạy trên SSD (general purpose hoặc IOPS cao) hoặc HDD (throughput hoặc cold).
- **EBS snapshot** là bản backup tăng dần tại một thời điểm. Bạn có thể copy snapshot sang Region khác và tạo volume mới từ nó.

### EC2 instance store

Một số instance type đi kèm ổ đĩa **gắn vật lý vào máy chủ**. Chúng rất nhanh nhưng **tạm thời**: dữ liệu mất khi instance stop hoặc terminate. Chỉ dùng cho cache, buffer và dữ liệu nháp.

### Amazon EFS

**Amazon Elastic File System (EFS)** là **file system NFS cho Linux** được quản lý hoàn toàn, nhiều instance, container và Lambda function có thể mount cùng lúc.

- Tự tăng giảm khi bạn thêm và xóa file. Không cần lên kế hoạch capacity.
- File system **Regional** lưu dữ liệu trên nhiều AZ. File system **One Zone** rẻ hơn nhưng chỉ nằm ở một AZ.
- Storage class: **Standard**, **Infrequent Access** và **Archive**, có lifecycle management để tự chuyển file ít dùng.

### Amazon FSx

**Amazon FSx** cung cấp file system được quản lý hoàn toàn, xây dựng trên các công nghệ thương mại và mã nguồn mở phổ biến:

| Lựa chọn FSx | Nhận ra bằng |
|--------------|--------------|
| **FSx for Windows File Server** | Workload Windows, **SMB**, tích hợp Active Directory |
| **FSx for Lustre** | High performance computing, machine learning, file system song song tốc độ cao, liên kết với S3 |
| **FSx for NetApp ONTAP** | Chuyển workload NetApp hoặc NAS, đa giao thức (NFS, SMB, iSCSI) |
| **FSx for OpenZFS** | Chuyển ZFS hoặc file server Linux, NFS độ trễ thấp |

> **Mẹo thi:** "file storage dùng chung cho Linux" là EFS. "File storage dùng chung cho Windows với Active Directory" là FSx for Windows File Server. "HPC" là FSx for Lustre.

---

## Hybrid storage và backup

### AWS Storage Gateway

**Storage Gateway** là dịch vụ **hybrid** cho ứng dụng on-premises truy cập cloud storage, có cache local để giảm độ trễ. Nó chạy dưới dạng VM hoặc thiết bị phần cứng trong data center của bạn.

| Loại gateway | On-premises thấy gì | Dữ liệu đi đâu |
|--------------|---------------------|----------------|
| **S3 File Gateway** | File share NFS hoặc SMB | Object trong Amazon S3 |
| **Volume Gateway** | Block volume iSCSI | Amazon S3, backup dưới dạng EBS snapshot |
| **Tape Gateway** | Thư viện tape ảo cho phần mềm backup hiện có | Tape ảo trong S3, lưu trữ sang các class S3 Glacier |

Ngoài ra còn Amazon FSx File Gateway, nhưng AWS đã ngừng nhận khách hàng mới cho dịch vụ này từ tháng 10/2024.

> **Mẹo thi:** "thay tape vật lý mà không đổi phần mềm backup" là Tape Gateway. "Ứng dụng on-premises cần truy cập S3 như một file share" là S3 File Gateway.

### AWS Backup

**AWS Backup** cho phép **quản lý và tự động hóa backup tập trung** cho nhiều dịch vụ AWS, như EBS, EC2, RDS, Aurora, DynamoDB, EFS, FSx và S3, từ một chỗ. Bạn định nghĩa **backup plan** (lịch và thời gian giữ), và có thể copy backup sang Region hoặc account khác. Đây là đáp án quen thuộc khi câu hỏi có cả "tập trung" và "backup policy".

---

## Database

### Quan hệ: Amazon RDS và Amazon Aurora

**Amazon RDS** là dịch vụ database quan hệ được quản lý. AWS lo việc tạo, vá lỗi, backup và phần cứng. Bạn vẫn quản lý schema, query và ai được truy cập dữ liệu.

- Engine: **MySQL, PostgreSQL, MariaDB, Oracle, Microsoft SQL Server và IBM Db2**.
- **Multi-AZ deployment:** một bản standby ở AZ khác với failover tự động. Dùng cho **high availability**.
- **Read replica:** bản sao phục vụ traffic đọc. Dùng cho **mở rộng đọc**, và có thể đặt ở Region khác.
- **Automated backup** với point-in-time recovery.

**Amazon Aurora** là engine quan hệ do AWS xây cho cloud, **tương thích MySQL và PostgreSQL**. Storage của nó phân tán, tự phục hồi, được replicate trên ba AZ và tự tăng dung lượng. Aurora hỗ trợ nhiều read replica độ trễ thấp, và **Aurora Serverless** có thể scale capacity theo nhu cầu.

> **Mẹo thi:** Multi-AZ là về availability, read replica là về hiệu năng. Đề rất thích tráo hai thứ này.

### NoSQL: Amazon DynamoDB

**Amazon DynamoDB** là **database key-value và document serverless**, được quản lý hoàn toàn, với hiệu năng **vài mili giây (single-digit millisecond)** ở mọi quy mô.

- Không có server hay database engine nào phải quản lý.
- Tự scale, với capacity on-demand hoặc provisioned.
- **Global tables** replicate dữ liệu qua nhiều Region cho app đa Region.
- **DynamoDB Accelerator (DAX)** thêm cache trong bộ nhớ để đọc nhanh hơn nữa.

Từ khóa: "serverless", "key-value", "quy mô cực lớn", "độ trễ mili giây", "schema linh hoạt".

### In-memory: Amazon ElastiCache

**ElastiCache** là cache trong bộ nhớ được quản lý, hỗ trợ **Valkey, Memcached và Redis OSS**. Bạn đặt nó trước database để cache các query hay dùng hoặc session data, giảm tải cho database. Có cả lựa chọn serverless.

### Data warehouse: Amazon Redshift

**Amazon Redshift** là **data warehouse** được quản lý cho phân tích (OLAP) trên khối lượng lớn dữ liệu có cấu trúc và bán cấu trúc bằng SQL. Câu hỏi nhắc tới "business intelligence", "query phân tích phức tạp trên hàng petabyte" hoặc "data warehouse" thì nghĩ tới Redshift. RDS và Aurora dành cho workload giao dịch (OLTP).

### Database chuyên dụng

| Dịch vụ | Loại | Nhận ra bằng |
|---------|------|--------------|
| **Amazon DocumentDB** | Document | "Tương thích MongoDB" |
| **Amazon Neptune** | Graph | "Dữ liệu liên kết chặt chẽ", mạng xã hội, phát hiện gian lận, gợi ý |
| **Amazon Keyspaces** | Wide-column | "Tương thích Apache Cassandra" |
| **Amazon MemoryDB** | In-memory database bền vững | Database chính tương thích Redis cần độ bền dữ liệu |

Phát hiện gian lận là một ví dụ hay từ ngành ngân hàng. Tìm ra các vòng tài khoản, thiết bị và merchant liên kết với nhau là bài toán graph, đúng thứ Neptune được xây ra để làm.

### Migration database: AWS DMS

**AWS Database Migration Service (DMS)** chuyển database lên AWS trong khi **database nguồn vẫn hoạt động**, giúp giảm downtime.

- Migration **homogeneous**: cùng engine, ví dụ Oracle sang Oracle trên RDS.
- Migration **heterogeneous**: khác engine, ví dụ Oracle sang Aurora PostgreSQL. Chuyển đổi schema trước bằng **DMS Schema Conversion** hoặc **AWS Schema Conversion Tool (SCT)**.
- DMS cũng có thể replicate dữ liệu liên tục, ví dụ để nạp vào data warehouse.

---

## Chọn nhanh

| Câu hỏi nói... | Đáp án |
|----------------|--------|
| Lưu bao nhiêu file, ảnh, backup cũng được | S3 |
| Lưu trữ nhiều năm với chi phí thấp nhất | S3 Glacier Deep Archive |
| Ổ boot hoặc ổ database cho một instance EC2 | EBS |
| File system dùng chung cho nhiều instance Linux | EFS |
| File share Windows với Active Directory | FSx for Windows File Server |
| On-premises truy cập cloud storage | Storage Gateway |
| Backup policy tập trung cho nhiều dịch vụ | AWS Backup |
| MySQL, PostgreSQL, Oracle, SQL Server được quản lý | RDS |
| Tương thích MySQL/PostgreSQL, cloud-native, hiệu năng cao | Aurora |
| NoSQL serverless, key-value, độ trễ mili giây | DynamoDB |
| Cache để giảm tải database | ElastiCache |
| Data warehouse cho phân tích | Redshift |
| Workload MongoDB | DocumentDB |
| Quan hệ dạng graph | Neptune |
| Chuyển database lên AWS với downtime tối thiểu | DMS |

---

## Câu hỏi luyện tập

**1.** Một công ty lưu file log được truy cập nhiều trong tháng đầu rồi gần như không bao giờ, nhưng phải giữ 7 năm với chi phí thấp nhất có thể. Nên dùng gì?
- A. Chỉ S3 Standard
- B. S3 Lifecycle rule chuyển object sang S3 Glacier Deep Archive
- C. EBS snapshot
- D. Chỉ S3 One Zone-IA

**2.** Nhiều instance EC2 Linux ở nhiều Availability Zone cần đọc và ghi cùng một bộ file cùng lúc. Dịch vụ nào phù hợp?
- A. Amazon EBS
- B. EC2 instance store
- C. Amazon EFS
- D. Amazon S3 Glacier Flexible Retrieval

**3.** Một công ty muốn database RDS tự động tiếp tục chạy nếu Availability Zone đang chứa nó gặp sự cố. Nên bật gì?
- A. Read replica
- B. Multi-AZ deployment
- C. Amazon ElastiCache
- D. S3 Cross-Region Replication

**4.** Một ứng dụng cần database serverless lưu dữ liệu key-value và trả kết quả trong vài mili giây ở mọi quy mô. Dịch vụ nào phù hợp?
- A. Amazon Redshift
- B. Amazon RDS for MySQL
- C. Amazon DynamoDB
- D. Amazon Neptune

**5.** Một công ty muốn thay thư viện tape vật lý bằng cloud storage mà không đổi phần mềm backup hiện có. Nên dùng dịch vụ nào?
- A. AWS Backup
- B. Storage Gateway Tape Gateway
- C. Amazon FSx for Lustre
- D. Amazon EFS

**6.** Một ngân hàng muốn chuyển database Oracle on-premises sang Amazon Aurora PostgreSQL trong khi nguồn vẫn đang được dùng. Tổ hợp nào phù hợp?
- A. AWS DMS kèm chuyển đổi schema
- B. AWS Backup với copy sang Region khác
- C. Amazon S3 Transfer Acceleration
- D. Amazon ElastiCache

**7.** Những dịch vụ AWS nào sau đây cung cấp file storage dùng chung? (Chọn HAI.)
- A. Amazon EFS
- B. Amazon EBS
- C. Amazon FSx
- D. Amazon DynamoDB
- E. EC2 instance store

<details>
<summary>Đáp án</summary>

1. **B.** Lifecycle rule tự chuyển dữ liệu cũ sang class rẻ hơn. Deep Archive rẻ nhất cho lưu trữ dài hạn.
2. **C.** EFS là file system NFS dùng chung mà nhiều instance Linux ở nhiều AZ có thể mount. EBS volume chỉ nằm trong một AZ.
3. **B.** Multi-AZ giữ một bản standby ở AZ khác với failover tự động. Read replica dùng để mở rộng đọc.
4. **C.** DynamoDB là serverless, key-value và document, với hiệu năng vài mili giây.
5. **B.** Tape Gateway giả lập thư viện tape ảo cho phần mềm backup hiện có và lưu tape trong S3.
6. **A.** Khác engine nghĩa là migration heterogeneous: chuyển đổi schema, rồi dùng DMS chuyển dữ liệu trong khi nguồn vẫn chạy.
7. **A và C.** EFS và FSx là file system được quản lý. EBS và instance store là block storage, còn DynamoDB là database NoSQL.

</details>

---

## Ghi nhớ

- Object (S3), block (EBS, instance store), file (EFS, FSx). Phân biệt rõ từng loại.
- **S3**: độ bền 11 số 9, mã hóa mặc định, chọn storage class theo tần suất truy cập. **Lifecycle rule** tự động chuyển class và xóa.
- **EBS** theo từng AZ, dữ liệu bền. **Instance store** nhanh nhưng tạm thời. **EFS** là NFS dùng chung cho Linux. **FSx** gồm Windows, Lustre, NetApp ONTAP và OpenZFS.
- **Storage Gateway** nối on-premises với cloud storage. **AWS Backup** tập trung hóa backup.
- **RDS/Aurora** cho quan hệ (Multi-AZ = availability, read replica = hiệu năng). **DynamoDB** cho NoSQL serverless. **ElastiCache** cho cache. **Redshift** cho phân tích. **DocumentDB**, **Neptune**, **Keyspaces** cho các mô hình dữ liệu riêng. **DMS** cho migration.

**Phần 9:** AI/ML, analytics và các nhóm dịch vụ khác, từ SageMaker AI và Bedrock đến Athena, Kinesis, SQS, SNS và CloudWatch.

## Tài liệu tham khảo

- [Understanding and managing Amazon S3 storage classes (AWS documentation)](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html)
- [Databases: Overview of Amazon Web Services (AWS whitepaper)](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/database.html)
- [What is Amazon RDS? (AWS documentation)](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html)
- [AWS Storage Gateway FAQs](https://aws.amazon.com/storagegateway/faqs/)
