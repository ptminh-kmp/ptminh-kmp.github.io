---
title: "AWS Cloud Practitioner (CLF-C02) — Phần 6: Hạ tầng toàn cầu và các cách triển khai trên AWS"
description: "Region, Availability Zone, edge location, Local Zone, Wavelength và Outposts, cách chọn Region, cùng các cách triển khai và kết nối tới AWS (console, CLI, SDK, CloudFormation, CDK, VPN, Direct Connect) cho kỳ thi CLF-C02."
published: 2026-12-26
pubDate: 2026-12-26T14:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-06-global-infrastructure-deployment-vi
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - global-infrastructure
  - infrastructure-as-code
category: aws
lang: vi
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 6
  total: 10
---

Xong phần bảo mật, chúng ta chuyển sang Domain 3, **Cloud Technology and Services** (34% đề, phần lớn nhất). Trước khi đi vào từng dịch vụ, bạn cần biết AWS chạy chúng **ở đâu** và bạn đưa workload lên đó **bằng cách nào**.

Phần này trả lời ba câu hỏi mà đề thi cứ hỏi đi hỏi lại dưới nhiều dạng:

1. Region, Availability Zone và các loại vị trí khác là gì?
2. Chọn Region như thế nào?
3. Triển khai lên AWS và kết nối mạng của mình tới AWS ra sao?

---

## Các thành phần của hạ tầng toàn cầu AWS

### Region

**Region** là một khu vực địa lý riêng biệt, ví dụ `ap-southeast-1` (Singapore). Mỗi Region được thiết kế **tách biệt với các Region khác** để đạt khả năng chịu lỗi và ổn định cao nhất.

Điểm chính:

- Phần lớn dịch vụ là **regional**: tài nguyên bạn tạo nằm trong Region bạn chọn.
- AWS **không** tự sao chép dữ liệu của bạn sang Region khác trừ khi bạn cấu hình.
- Một số dịch vụ là **global**, như IAM, Amazon Route 53 và Amazon CloudFront.

### Availability Zone (AZ)

**Availability Zone** là một hoặc nhiều data center riêng biệt, có nguồn điện, mạng và kết nối dự phòng, đặt ở các cơ sở tách rời nhau. Theo AWS:

- Mỗi Region có **ít nhất ba** AZ.
- Các AZ cách nhau một khoảng đáng kể (nhiều kilômét), nhưng mọi AZ trong một Region đều nằm trong phạm vi **100 km** của nhau.
- Các AZ nối với nhau bằng mạng độ trễ thấp, băng thông cao, có dự phòng.

Vì các AZ tách biệt, một vụ cháy hay lũ lụt chỉ nên ảnh hưởng tới một AZ. Đó là lý do đáp án chuẩn cho **high availability** là: triển khai trên **nhiều AZ**. Để chống sự cố ở cả một Region (disaster recovery), hãy dùng **multi-Region**.

### Edge location

**Edge location** (point of presence) là các điểm đặt ở nhiều thành phố trên thế giới, đưa nội dung và điểm vào mạng tới gần người dùng hơn. Các dịch vụ dùng edge location gồm:

- **Amazon CloudFront** (CDN, cache nội dung gần người dùng)
- **Amazon Route 53** (DNS)
- **AWS Global Accelerator** (đưa traffic vào mạng AWS ở điểm gần người dùng)
- **AWS WAF và AWS Shield** khi gắn với CloudFront

Số edge location nhiều hơn số Region rất nhiều. Bạn không chạy EC2 instance ở edge location.

### Local Zone, Wavelength Zone và Outposts

Các lựa chọn này đưa AWS tới gần người dùng hơn hoặc vào hẳn tòa nhà của bạn.

| Lựa chọn | Là gì | Khi nào phù hợp |
|----------|-------|-----------------|
| **AWS Local Zones** | Phần mở rộng của một Region, đặt compute, storage, database và một số dịch vụ chọn lọc ở khu đô thị gần người dùng | Workload cần độ trễ vài mili giây cho người dùng ở một thành phố cụ thể, như render media hay game thời gian thực |
| **AWS Wavelength Zones** | Compute và storage của AWS đặt ở rìa **mạng 5G** của nhà mạng viễn thông | App cần độ trễ cực thấp cho thiết bị di động và 5G |
| **AWS Outposts** | Hạ tầng và dịch vụ AWS lắp đặt trong **data center của chính bạn**, do AWS quản lý | Workload phải ở lại on-premises vì độ trễ thấp, xử lý dữ liệu tại chỗ hoặc yêu cầu lưu trữ dữ liệu trong nước |

> **Mẹo thi:** "5G" → Wavelength. "Trong data center của chúng tôi, nhưng dùng API và dịch vụ AWS" → Outposts. "Độ trễ thấp cho người dùng ở một thành phố cụ thể" → Local Zones. "Cache nội dung tĩnh toàn cầu" → CloudFront tại edge location.

### Sơ đồ tóm tắt

```
Hạ tầng toàn cầu AWS
├── Region (vd. ap-southeast-1)           khu vực địa lý tách biệt
│   ├── Availability Zone A               một hoặc nhiều data center
│   ├── Availability Zone B
│   ├── Availability Zone C               ít nhất 3 AZ mỗi Region
│   └── Local Zone (tùy chọn)             phần mở rộng của Region gần một thành phố
├── Wavelength Zone                       nằm trong mạng 5G của nhà mạng
├── Edge location                         CloudFront, Route 53, Global Accelerator
└── Outposts                              rack AWS trong data center của bạn
```

---

## Cách chọn Region

Blog kiến trúc của AWS nêu bốn yếu tố chính:

| Yếu tố | Câu hỏi cần đặt ra |
|--------|--------------------|
| **Compliance** | Luật hoặc cơ quan quản lý có yêu cầu dữ liệu phải ở trong một quốc gia nhất định không? Yếu tố này có thể lấn át mọi yếu tố khác. |
| **Latency (khoảng cách)** | Phần lớn người dùng ở đâu? Gần hơn thường nhanh hơn. |
| **Cost** | Giá của cùng một dịch vụ khác nhau giữa các Region. |
| **Dịch vụ và tính năng** | Dịch vụ hoặc tính năng bạn cần đã có ở Region đó chưa? Dịch vụ mới không ra mắt ở mọi nơi cùng lúc. |

Trong ngân hàng, thứ tự này rất quan trọng. Quy định lưu trữ dữ liệu của ngân hàng trung ương thường quyết định Region trước, sau đó mới tới độ trễ và chi phí. Khi Region trong nước chưa phải là lựa chọn cho dữ liệu core, thiết kế hybrid giữ dữ liệu on-premises (đôi khi trên Outposts) là chuyện phổ biến.

> **Mẹo thi:** câu hỏi nhắc tới **data residency** hay **quy định địa phương** thì đáp án là compliance, không phải giá hay độ trễ.

---

## Các cách tương tác và triển khai trên AWS

Mọi thứ trên AWS đều là API call. Các công cụ dưới đây chỉ là những cách khác nhau để gọi các API đó.

| Cách | Là gì | Phù hợp cho |
|------|-------|-------------|
| **AWS Management Console** | Giao diện web | Học, tác vụ làm một lần, xem dashboard |
| **AWS CLI** | Công cụ dòng lệnh để gọi dịch vụ AWS | Script và tự động hóa từ terminal |
| **AWS CloudShell** | Shell chạy trên trình duyệt ngay trong console, cài sẵn AWS CLI | Dùng CLI nhanh mà không cần cài gì trên máy |
| **AWS SDK** | Thư viện cho các ngôn ngữ như Python, Java, JavaScript, .NET và Go | Gọi AWS từ code ứng dụng |
| **Infrastructure as code (IaC)** | Định nghĩa hạ tầng bằng template hoặc code, rồi triển khai lặp lại được | Môi trường nhất quán, có version, lặp lại được |

### Infrastructure as code: CloudFormation và CDK

**AWS CloudFormation** cho phép mô tả tài nguyên trong một **template** (JSON hoặc YAML). CloudFormation tạo chúng thành một **stack**, đúng thứ tự, và có thể cập nhật hay xóa cả stack cùng lúc. Bản thân CloudFormation không tính thêm phí khi dùng với tài nguyên AWS; bạn trả tiền cho các tài nguyên nó tạo ra.

**AWS Cloud Development Kit (AWS CDK)** cho phép định nghĩa cùng hạ tầng đó bằng các ngôn ngữ lập trình quen thuộc như TypeScript, Python, Java, C# hay Go. CDK chuyển code của bạn thành template CloudFormation và triển khai thông qua CloudFormation.

Vì sao IaC quan trọng (và vì sao đề thi thích nó):

- **Lặp lại được:** cùng một template dựng dev, test và production giống hệt nhau.
- **Quản lý phiên bản:** thay đổi hạ tầng đi qua code review như code ứng dụng.
- **Ít lỗi do con người:** không phải click tay trên console.
- **Khôi phục nhanh:** dựng lại môi trường từ template.

Trong các dự án tích hợp, giữ mọi API gateway, queue và cấu hình mạng trong IaC sẽ sớm cho thấy lợi ích. Khi auditor hỏi "tháng trước production đã thay đổi gì?", câu trả lời nằm trong lịch sử Git, không phải trong trí nhớ của ai đó.

### Managed và self-managed (ghi chú nhanh)

Bạn cũng có thể triển khai bằng cách để AWS quản lý nhiều hơn. Ví dụ, **AWS Elastic Beanstalk** triển khai code của bạn lên hạ tầng được quản lý, còn **Amazon EC2** để OS và runtime cho bạn tự lo. Phần 7 sẽ đi sâu vào các lựa chọn compute này.

---

## Kết nối tới AWS

Văn phòng hoặc data center của bạn đi tới tài nguyên trên AWS bằng cách nào?

| Lựa chọn | Hoạt động thế nào | Đặc điểm chính |
|----------|-------------------|----------------|
| **Public internet** | Truy cập endpoint công khai qua HTTPS | Đơn giản nhất, không cần thiết lập, nhưng traffic đi qua internet |
| **AWS Site-to-Site VPN** | Tunnel **IPsec** mã hóa giữa mạng của bạn và VPC, chạy qua internet | Thiết lập nhanh, có mã hóa, hiệu năng phụ thuộc internet |
| **AWS Client VPN** | VPN được quản lý cho **từng người dùng** (ví dụ nhân viên làm việc từ xa) truy cập AWS và mạng on-premises | Truy cập từ xa theo từng người |
| **AWS Direct Connect** | **Kết nối mạng riêng, chuyên dụng** từ cơ sở của bạn tới AWS | Hiệu năng ổn định, độ trễ thấp, băng thông cao, không đi qua internet công cộng |

Những điều cần nhớ về Direct Connect:

- Đây là kết nối riêng, nhưng traffic **không được mã hóa mặc định**. Bạn có thể thêm mã hóa bằng MACsec trên các loại kết nối hỗ trợ, hoặc chạy IPsec VPN bên trên Direct Connect.
- Có kết nối vật lý nên thời gian thiết lập lâu hơn VPN.
- Thiết kế phổ biến là **Direct Connect làm đường chính và Site-to-Site VPN làm đường dự phòng**.

> **Mẹo thi:** "hiệu năng mạng ổn định", "dedicated", "kết nối riêng không đi qua internet" → Direct Connect. "Kết nối nhanh, có mã hóa qua internet" → Site-to-Site VPN.

Mô hình này rất phổ biến trong ngân hàng: các đường Direct Connect dự phòng lẫn nhau mang traffic production giữa hệ thống core và AWS, còn một đường VPN luôn sẵn sàng làm phương án dự phòng.

---

## Câu hỏi luyện tập

**1.** Một công ty muốn ứng dụng tiếp tục chạy nếu một data center gặp sự cố. Cách đơn giản được khuyến nghị là gì?
- A. Triển khai ứng dụng ở một Availability Zone với instance lớn hơn
- B. Triển khai ứng dụng trên nhiều Availability Zone trong một Region
- C. Triển khai ứng dụng lên edge location
- D. Dùng AWS CloudShell

**2.** Một ngân hàng phải giữ dữ liệu khách hàng trong nước theo quy định địa phương. Yếu tố nào nên quyết định việc chọn AWS Region trước tiên?
- A. Chi phí
- B. Độ trễ
- C. Compliance và data residency
- D. Số lượng edge location

**3.** Một công ty muốn chạy dịch vụ AWS on-premises trong data center của mình, dùng cùng API và công cụ như trên AWS cloud. Lựa chọn nào phù hợp?
- A. AWS Local Zones
- B. AWS Wavelength
- C. AWS Outposts
- D. Amazon CloudFront

**4.** Một team muốn tạo các môi trường development, test và production giống hệt nhau từ một template và theo dõi thay đổi bằng version control. Nên dùng dịch vụ nào?
- A. AWS CloudFormation
- B. AWS Management Console
- C. Amazon CloudWatch
- D. AWS Direct Connect

**5.** Một công ty cần kết nối riêng, chuyên dụng, hiệu năng ổn định giữa data center và AWS, không đi qua internet công cộng. Dịch vụ nào phù hợp?
- A. AWS Site-to-Site VPN
- B. AWS Client VPN
- C. AWS Direct Connect
- D. Amazon Route 53

**6.** Một studio game cần độ trễ cực thấp cho người chơi trên mạng di động 5G. Lựa chọn hạ tầng nào được thiết kế cho việc này?
- A. AWS Wavelength Zones
- B. AWS Outposts
- C. Một AWS Region thứ hai
- D. Amazon S3 Glacier

<details>
<summary>Đáp án</summary>

1. **B.** Trải ra nhiều AZ là cách chuẩn để đạt high availability. Instance lớn hơn trong một AZ vẫn chung một điểm lỗi.
2. **C.** Quy định compliance và data residency có thể bắt buộc một Region cụ thể, trước khi xét tới chi phí hay độ trễ.
3. **C.** Outposts đưa hạ tầng và dịch vụ AWS vào cơ sở của bạn. Local Zones là các điểm do AWS vận hành gần thành phố.
4. **A.** CloudFormation là infrastructure as code: template, stack và triển khai lặp lại được. AWS CDK cũng được, vì CDK triển khai thông qua CloudFormation.
5. **C.** Direct Connect là kết nối riêng chuyên dụng. Site-to-Site VPN có mã hóa nhưng chạy qua internet.
6. **A.** Wavelength Zones đặt compute của AWS ở rìa mạng 5G của nhà mạng.

</details>

---

## Ghi nhớ

- **Region** = khu vực địa lý tách biệt. **AZ** = một hoặc nhiều data center; mỗi Region có ít nhất ba AZ.
- **Multi-AZ** cho high availability, **multi-Region** cho disaster recovery.
- **Edge location** phục vụ CloudFront, Route 53 và Global Accelerator ở gần người dùng.
- **Local Zones** (gần một thành phố), **Wavelength** (5G), **Outposts** (data center của bạn).
- Chọn Region theo **compliance, độ trễ, chi phí và dịch vụ sẵn có**, compliance đứng đầu.
- Triển khai bằng **console, CLI, CloudShell, SDK**, hoặc bằng code với **CloudFormation** và **CDK**.
- Kết nối bằng **Site-to-Site VPN** (mã hóa, qua internet), **Client VPN** (từng người dùng) hoặc **Direct Connect** (chuyên dụng, riêng tư, ổn định).

**Phần 7:** compute và networking, gồm EC2, Auto Scaling, load balancer, Lambda và container, cùng VPC, Route 53 và CloudFront.

## Tài liệu tham khảo

- [AWS Regions and Availability Zones (documentation)](https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions-availability-zones.html)
- [AWS Global Infrastructure: Regions and Availability Zones](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/)
- [What to consider when selecting a Region for your workloads (AWS Architecture Blog)](https://aws.amazon.com/blogs/architecture/what-to-consider-when-selecting-a-region-for-your-workloads/)
- [AWS Direct Connect and IPsec VPN (Hybrid Networking Lens)](https://docs.aws.amazon.com/wellarchitected/latest/hybrid-networking-lens/aws-direct-connect-and-ipsec-vpn.html)
