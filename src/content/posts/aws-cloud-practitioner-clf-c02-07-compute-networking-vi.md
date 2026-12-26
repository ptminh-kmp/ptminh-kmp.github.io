---
title: "AWS Cloud Practitioner (CLF-C02) — Phần 7: Dịch vụ Compute và Networking"
description: "Các họ instance EC2, Auto Scaling, load balancer, Lambda, container, Beanstalk và Lightsail, cùng VPC cơ bản, Route 53, CloudFront, Global Accelerator và Transit Gateway, giải thích cho kỳ thi CLF-C02."
published: 2026-12-26
pubDate: 2026-12-26T15:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-07-compute-networking-vi
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - compute
  - networking
category: aws
lang: vi
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 7
  total: 10
---

Phần 6 đã nói AWS chạy ở đâu và bạn kết nối tới nó bằng cách nào. Giờ chúng ta bước vào Domain 3, **Cloud Technology and Services**, domain lớn nhất của đề thi. Phần này nói về hai viên gạch đầu tiên của mọi kiến trúc: **compute** (code chạy ở đâu) và **networking** (traffic đi tới đó bằng cách nào).

Đề thi không bắt bạn cấu hình các dịch vụ này. Đề bắt bạn **chọn đúng dịch vụ** từ một mô tả ngắn. Vì vậy với mỗi dịch vụ, hãy tập trung vào "nó giải quyết vấn đề gì" và "từ khóa nào dẫn tới nó".

---

## Tổng quan các lựa chọn compute

AWS cho bạn cả một dải lựa chọn, từ toàn quyền kiểm soát đến được quản lý hoàn toàn:

| Bạn muốn... | Dịch vụ | Mô hình |
|-------------|---------|---------|
| Chạy server ảo và tự quản lý OS | **Amazon EC2** | IaaS |
| Chạy container và để AWS điều phối | **Amazon ECS** hoặc **Amazon EKS** | Container |
| Chạy container mà không quản lý server | **AWS Fargate** | Serverless container |
| Chạy một function khi có sự kiện, không có server nào | **AWS Lambda** | Serverless |
| Upload code và để AWS lo phần platform | **AWS Elastic Beanstalk** | PaaS |
| Có một server hoặc website đơn giản với giá hàng tháng dễ đoán | **Amazon Lightsail** | VPS đơn giản hóa |

Càng đi về phía "serverless", bạn càng ít phải vận hành, và AWS càng gánh nhiều hơn theo shared responsibility model.

---

## Amazon EC2

**Amazon Elastic Compute Cloud (EC2)** cung cấp server ảo có thể thay đổi kích thước, gọi là **instance**. Bạn chọn CPU, memory, storage và networking, và bạn chịu trách nhiệm về guest OS, vá lỗi và phần mềm trên đó.

Các thành phần cần nhận ra:

- **AMI (Amazon Machine Image):** template để instance khởi động (OS cộng phần mềm cài sẵn).
- **Instance type:** kích thước và cấu hình phần cứng, ví dụ `m7g.large`.
- **EBS volume:** block storage qua mạng gắn vào instance (Phần 8).
- **Security group:** firewall ảo stateful bao quanh instance (Phần 5).
- **Key pair:** dùng để đăng nhập instance Linux qua SSH.

### Các họ instance

Chữ cái đầu của instance type cho biết họ của nó. Bạn không cần thuộc các thế hệ, chỉ cần nhớ các nhóm:

| Nhóm | Ví dụ họ | Phù hợp cho |
|------|----------|-------------|
| **General purpose** | M, T | Workload cân bằng: web server, database nhỏ, dev/test. T là loại burstable. |
| **Compute optimized** | C | Việc nặng CPU: batch processing, chuyển mã media, game server |
| **Memory optimized** | R, X | Dataset lớn trong bộ nhớ: in-memory database, phân tích real-time |
| **Accelerated computing** | P, G | GPU và các bộ tăng tốc khác: machine learning, đồ họa |
| **Storage optimized** | I, D | I/O ổ đĩa local cao, độ trễ thấp: database lớn, data warehousing |
| **HPC optimized** | Hpc | Mô phỏng quy mô lớn và high performance computing |

> **Mẹo thi:** "in-memory database" hoặc "cache lớn" là memory optimized. "Bộ xử lý hiệu năng cao" hoặc "batch processing" là compute optimized. "Đọc ghi tuần tự lên storage local" là storage optimized.

### Các hình thức mua (sơ lược)

Cùng một instance, bạn có thể trả tiền theo nhiều cách: **On-Demand**, **Savings Plans**, **Reserved Instances**, **Spot Instances**, **Dedicated Hosts**, **Dedicated Instances** và **Capacity Reservations**. Phần 10 sẽ nói khi nào dùng loại nào. Giờ chỉ cần nhớ Spot rẻ nhất nhưng có thể bị thu hồi, còn On-Demand không cần cam kết.

---

## Scaling và load balancing

### Amazon EC2 Auto Scaling

Một **Auto Scaling group** giữ cho số lượng instance EC2 luôn phù hợp:

- Bạn đặt capacity **minimum**, **maximum** và **desired**.
- Nó **tự thay thế instance không khỏe**.
- Nó **scale out và scale in** theo metric (ví dụ CPU trung bình) hoặc theo lịch.

Đây là cách bạn có **elasticity** và **high availability** với EC2, nhất là khi group trải trên nhiều Availability Zone.

### Elastic Load Balancing (ELB)

Load balancer phân phối traffic đến nhiều target (instance EC2, container, địa chỉ IP, Lambda function) và chỉ gửi traffic tới target khỏe.

| Loại | Làm việc với | Chọn khi câu hỏi nhắc tới |
|------|-------------|---------------------------|
| **Application Load Balancer (ALB)** | HTTP, HTTPS, WebSocket | Định tuyến theo URL path hoặc host name, microservices, web app |
| **Network Load Balancer (NLB)** | TCP, UDP, TLS | Hiệu năng rất cao, hàng triệu request, IP tĩnh cho mỗi AZ |
| **Gateway Load Balancer (GWLB)** | Gói IP tới virtual appliance | Firewall hoặc thiết bị kiểm tra traffic của bên thứ ba |

Ngoài ra còn **Classic Load Balancer** đời cũ hơn. Với thiết kế mới, đề thi mong bạn chọn một trong ba loại trên.

Auto Scaling và ELB gần như luôn đi cùng nhau: ELB chia traffic, Auto Scaling điều chỉnh số instance phía sau.

---

## Serverless và container

### AWS Lambda

**Lambda** chạy code của bạn khi có sự kiện, không cần tạo hay quản lý server.

- Được kích hoạt bởi sự kiện: một object được upload lên S3, một message trong queue, một API call qua Amazon API Gateway, một lịch chạy, và rất nhiều nguồn khác.
- Tự scale từ 0 lên rất nhiều lượt chạy song song.
- Bạn trả theo số request và thời gian compute, tính theo mili giây.
- Mỗi lượt chạy có **thời gian chạy tối đa**. Tại thời điểm viết bài, trang Lambda quotas ghi 30 phút cho function tiêu chuẩn (tài liệu ôn thi cũ ghi 15 phút). Dù con số nào, Lambda hợp với tác vụ ngắn, hướng sự kiện hơn là server chạy liên tục.

> **Mẹo thi:** "chạy code không cần tạo server", "event-driven" và "chỉ trả tiền khi code chạy" đều dẫn tới Lambda.

### Container: ECS, EKS, Fargate và ECR

| Dịch vụ | Là gì |
|---------|-------|
| **Amazon ECS** (Elastic Container Service) | Dịch vụ điều phối container do AWS tự phát triển |
| **Amazon EKS** (Elastic Kubernetes Service) | **Kubernetes** được quản lý |
| **AWS Fargate** | Compute engine serverless cho container. Dùng được với ECS và EKS, nên bạn không phải quản lý instance EC2 cho container |
| **Amazon ECR** (Elastic Container Registry) | Lưu trữ container image |

Một điểm hay nhầm: ECS và EKS **điều phối** container. Fargate (hoặc EC2) là **nơi container chạy**. Câu hỏi nói "Kubernetes" thì đáp án là EKS. Nói "container không cần quản lý server" thì đáp án có Fargate.

### AWS Elastic Beanstalk

Bạn upload code ứng dụng (Java, .NET, Node.js, Python, PHP, Go, Ruby, Docker và nhiều loại khác), Beanstalk sẽ tạo và quản lý instance EC2, load balancer, Auto Scaling và monitoring cho bạn. Bạn vẫn có toàn quyền truy cập tài nguyên bên dưới nếu cần. Đây là đáp án **PaaS** kinh điển.

### Amazon Lightsail

Lightsail gói server ảo, storage, data transfer và IP tĩnh thành **các gói đơn giản với giá hàng tháng dễ đoán**. Nó dành cho người muốn dựng nhanh website, blog hoặc app nhỏ mà không phải học toàn bộ EC2 và VPC.

> **Mẹo thi:** "một developer ít kinh nghiệm cloud muốn chi phí hàng tháng thấp, dễ đoán cho một website đơn giản" là Lightsail, không phải EC2.

---

## Networking cơ bản: Amazon VPC

**Virtual Private Cloud (VPC)** là mạng riêng, cô lập về mặt logic của bạn bên trong một AWS Region. Bạn chọn dải địa chỉ IP và chia nó thành các subnet.

| Thành phần | Chức năng |
|------------|-----------|
| **Subnet** | Một dải địa chỉ IP nằm trong một Availability Zone |
| **Public subnet** | Subnet có route table gửi traffic internet tới internet gateway |
| **Private subnet** | Subnet không có đường trực tiếp ra internet (database, app server) |
| **Internet gateway (IGW)** | Cho phép VPC giao tiếp với internet |
| **NAT gateway** | Cho instance trong private subnet gọi ra internet (để cập nhật) nhưng chặn kết nối khởi tạo từ internet |
| **Route table** | Bộ quy tắc quyết định traffic đi đâu |
| **Security group** | Firewall stateful ở mức instance hoặc network interface |
| **Network ACL** | Firewall stateless ở mức subnet |
| **VPC endpoint** | Kết nối riêng từ VPC tới các dịch vụ AWS được hỗ trợ mà không đi qua internet |
| **VPC peering** | Kết nối riêng giữa hai VPC |

Thiết kế ba tầng điển hình đặt load balancer ở public subnet, còn app server và database ở private subnet, trải trên ít nhất hai AZ.

Trong các dự án tích hợp ngân hàng, gần như mọi thứ nằm trong private subnet. Lời gọi ra ngoài đi qua NAT gateway hoặc VPC endpoint, còn đường về core on-premises đi qua Direct Connect hoặc VPN (Phần 6). Internet công cộng chỉ chạm tới load balancer hoặc CDN.

### AWS Transit Gateway

Khi có nhiều VPC và mạng on-premises, nối từng cặp bằng peering sẽ rối như mạng nhện. **Transit Gateway** đóng vai trò **hub** trung tâm mà mọi VPC và kết nối on-premises gắn vào, biến mô hình mesh thành hub-and-spoke.

> **Mẹo thi:** "kết nối hàng trăm VPC và mạng on-premises qua một hub trung tâm" là Transit Gateway.

---

## Edge và mạng toàn cầu

### Amazon Route 53

Route 53 là dịch vụ **DNS** có tính sẵn sàng cao của AWS. Nó có thể:

- Đăng ký tên miền.
- Dịch tên như `example.com` thành địa chỉ IP.
- Chạy **health check** và định tuyến traffic theo các routing policy như simple, weighted, latency-based, failover, geolocation và geoproximity.

> **Mẹo thi:** "đưa người dùng tới Region có độ trễ thấp nhất" hoặc "chuyển sang site dự phòng khi site chính không khỏe" đều là routing policy của Route 53.

### Amazon CloudFront

CloudFront là **content delivery network (CDN)**. Nó cache nội dung tại các **edge location** gần người dùng, nên website, video, API và file tải về nhanh hơn. Nó cũng tích hợp với AWS WAF và AWS Shield để bảo vệ ngay tại edge.

### AWS Global Accelerator

Global Accelerator cho ứng dụng của bạn các **địa chỉ IP tĩnh** làm điểm vào cố định, rồi đưa traffic người dùng đi qua **mạng toàn cầu của AWS** tới endpoint khỏe gần nhất ở một hoặc nhiều Region.

### CloudFront vs Global Accelerator

Cả hai đều dùng mạng edge của AWS nên rất dễ nhầm:

| | CloudFront | Global Accelerator |
|--|-----------|--------------------|
| Nhiệm vụ chính | **Cache** nội dung gần người dùng | **Định tuyến** traffic qua mạng AWS tới endpoint tốt nhất |
| Có cache | Có | Không |
| Dùng điển hình | Website, static asset, video, API | Traffic không phải HTTP (TCP/UDP), game, app cần IP tĩnh và failover giữa Region nhanh |
| Điểm vào | Domain name của distribution | Địa chỉ IP anycast tĩnh |

---

## Câu hỏi luyện tập

**1.** Một công ty cần chạy in-memory database lớn trên Amazon EC2. Nhóm instance nào phù hợp nhất?
- A. Compute optimized
- B. Memory optimized
- C. Storage optimized
- D. Accelerated computing

**2.** Một team muốn chạy Kubernetes trên AWS mà không phải quản lý Kubernetes control plane. Nên dùng dịch vụ nào?
- A. Amazon ECS
- B. Amazon EKS
- C. AWS Elastic Beanstalk
- D. Amazon Lightsail

**3.** Một web app phải định tuyến request tới các service khác nhau dựa trên URL path, ví dụ `/payments` và `/accounts`. Load balancer nào phù hợp?
- A. Network Load Balancer
- B. Gateway Load Balancer
- C. Application Load Balancer
- D. Amazon Route 53

**4.** Instance trong private subnet cần tải bản cập nhật phần mềm từ internet, nhưng không được nhận kết nối khởi tạo từ internet. Cần thêm gì?
- A. Một internet gateway gắn trực tiếp vào private subnet
- B. Một NAT gateway
- C. AWS Global Accelerator
- D. Amazon CloudFront

**5.** Một công ty muốn một function chạy mỗi khi có file được upload lên S3 bucket, và chỉ muốn trả tiền khi code chạy. Dịch vụ nào phù hợp?
- A. Amazon EC2 với Auto Scaling
- B. AWS Lambda
- C. Amazon ECS trên EC2
- D. Amazon Lightsail

**6.** Một game multiplayer toàn cầu dùng UDP và cần địa chỉ IP cố định cho client, với traffic đi qua mạng AWS tới Region khỏe gần nhất. Dịch vụ nào phù hợp nhất?
- A. Amazon CloudFront
- B. AWS Transit Gateway
- C. AWS Global Accelerator
- D. Amazon Route 53 simple routing

<details>
<summary>Đáp án</summary>

1. **B.** Instance memory optimized (họ R, X) được thiết kế cho dataset lớn trong bộ nhớ.
2. **B.** EKS là Kubernetes được quản lý. ECS là bộ điều phối riêng của AWS, không phải Kubernetes.
3. **C.** ALB làm việc ở mức HTTP và hỗ trợ định tuyến theo path và host.
4. **B.** NAT gateway chỉ cho phép traffic khởi tạo từ bên trong ra. Thêm route tới internet gateway sẽ biến subnet thành public.
5. **B.** Lambda hướng sự kiện và tính tiền theo request và thời gian chạy.
6. **C.** Global Accelerator cung cấp IP tĩnh và hỗ trợ TCP/UDP. CloudFront là cache nội dung, còn Transit Gateway dùng để nối các mạng.

</details>

---

## Ghi nhớ

- **EC2** = server ảo do bạn quản lý. Nhớ các nhóm instance và từ khóa đi kèm.
- **Auto Scaling** điều chỉnh capacity và thay instance hỏng. **ELB** chia traffic: ALB cho HTTP, NLB cho hiệu năng TCP/UDP, GWLB cho appliance.
- **Lambda** = function hướng sự kiện, có giới hạn thời gian chạy mỗi lượt. **Fargate** = serverless container. **EKS** = Kubernetes. **Beanstalk** = PaaS. **Lightsail** = đơn giản, giá dễ đoán.
- **VPC**: public subnet route tới internet gateway, private subnet dùng NAT gateway để gọi ra ngoài. **Transit Gateway** là hub cho nhiều mạng.
- **Route 53** = DNS và routing policy. **CloudFront** = CDN có cache. **Global Accelerator** = IP tĩnh và định tuyến qua mạng AWS.

**Phần 8:** storage và database, từ S3 storage class và EBS đến RDS, Aurora và DynamoDB.

## Tài liệu tham khảo

- [Amazon EC2 instance types (AWS)](https://aws.amazon.com/ec2/instance-types/)
- [How Elastic Load Balancing works (AWS documentation)](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html)
- [Lambda quotas (AWS documentation)](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html)
- [How AWS Global Accelerator works (AWS documentation)](https://docs.aws.amazon.com/global-accelerator/latest/dg/introduction-how-it-works.html)
