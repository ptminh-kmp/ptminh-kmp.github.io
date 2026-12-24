---
title: "Monny: Quản lý khoản phải trả & chi tiêu"
tagline: "Biết ngay tháng này còn phải trả bao nhiêu. Gói đăng ký, trả góp, hóa đơn, thẻ tín dụng: gom về một nơi, nhắc trước hạn, không bao giờ trễ."
description: "Monny giúp bạn theo dõi mọi khoản trả định kỳ (Netflix, Spotify, trả góp thẻ, tiền điện nước), nhắc trước hạn, đánh dấu đã trả 1 chạm ngay trên widget, quản lý thẻ tín dụng theo kỳ sao kê, ghi thu chi và sổ nợ cá nhân. Dữ liệu nằm trên máy bạn, không bắt buộc tạo tài khoản."
image: ""
screenshots: []
platform: "iOS, Android"
type: "Mobile App"
techStack:
  - Flutter
  - Riverpod
  - Drift (SQLite)
  - WidgetKit
  - Android App Widgets
  - Firebase Auth
  - RevenueCat
  - Google AdMob
status: "Sắp ra mắt"
demo: ""
appStoreUrl: ""
playStoreUrl: ""
category: "Tài chính"
tags:
  - tài chính cá nhân
  - quản lý chi tiêu
  - trả góp
  - gói đăng ký
  - flutter
  - indie dev
lang: vi
draft: false
---

Đầu tháng lương về, cuối tháng ví rỗng, và bạn chẳng nhớ nổi tiền đã đi đâu.

Thật ra phần lớn không phải do tiêu hoang. Nó nằm ở những khoản **tự động trừ mỗi tháng** mà ta quên mất: Netflix, Spotify, iCloud, ChatGPT Plus, kỳ trả góp chiếc điện thoại mua bằng thẻ, tiền điện, tiền nước, tiền mạng. Mỗi thứ một chút, cộng lại là một con số làm bạn giật mình. Còn tệ hơn nữa là lỡ hạn thẻ tín dụng một ngày và bị tính phí phạt.

**Monny** sinh ra để giải đúng bài toán đó.

***

## Một câu hỏi, một câu trả lời: "Tháng này còn phải trả bao nhiêu?"

Mở Monny là thấy ngay con số lớn nhất trên màn hình: **còn phải trả tháng này**. Bên dưới là dải 7 ngày tới và danh sách những khoản "Cần trả", xếp theo ngày đến hạn. Không cần mở bảng tính, không cần lục tin nhắn ngân hàng.

Muốn xem xa hơn? Mở **lịch tháng**, chạm vào một ngày để xem khoản nào đến hạn hôm đó, kèm tổng đã trả / còn phải trả của cả tháng.

## Gói đăng ký, trả góp, hóa đơn: mỗi loại một cách tính đúng

- **Gói đăng ký**: gõ "Net…" là Monny gợi ý Netflix, điền sẵn tên, biểu tượng, màu và giá tham khảo. Có sẵn YouTube Premium, Spotify, iCloud+, ChatGPT Plus, LinkedIn Premium và nhiều dịch vụ khác. Chu kỳ hằng tháng, 3, 6 hoặc 12 tháng; gói trả theo năm chỉ hiện đúng tháng phải trả, nên tổng tháng là **tiền thật** chứ không phải số chia đều.
- **Trả góp thẻ tín dụng**: nhập số tiền gốc, số kỳ, % phí. Monny so sánh hai cách tính phí ("chia đều" và "trả phí tháng đầu"), cho bạn xem trước tiền mỗi kỳ và tổng phải trả *trước khi* bạn quyết định.
- **Hóa đơn**: tiền điện, nước, internet... số tiền thay đổi mỗi kỳ thì nhập khi trả.

Hạn rơi vào thứ Bảy, Chủ nhật? Monny tự dời sang thứ Hai, đúng như ngân hàng vẫn làm. Đã trả góp từ 6 tháng trước mới cài app? Nhập bù các kỳ cũ trong vài giây.

## Không bao giờ trễ hạn

Mỗi khoản có giờ đến hạn riêng và lịch nhắc riêng: nhắc trước vài phút, vài giờ hay vài ngày, cộng một thông báo đúng giờ. Chạm vào thông báo là mở thẳng khoản đó. Những nhắc quan trọng như hạn thanh toán thẻ tín dụng được ưu tiên.

## Đánh dấu đã trả 1 chạm, ngay trên màn hình chính

Đây là tính năng mà chính mình dùng nhiều nhất. Widget **"Sắp đến hạn"** hiện các khoản sắp tới ngay trên màn hình chính, có nút ✓ để **đánh dấu đã trả mà không cần mở app**. Monny tự trừ tiền ở ví mặc định và ghi giao dịch. Bấm nhầm? Hoàn tác được.

- Android: một widget co giãn, tự đổi bố cục từ 2×2 đến 4×3.
- iOS: nhỏ, vừa, lớn, cùng widget màn hình khóa đếm ngược đến kỳ tới.
- Bản Pro mở thêm widget lịch tuần, thêm nhanh, tiến độ trả góp và số dư ví.

## Thẻ tín dụng, hiểu theo đúng kỳ sao kê

Khai báo hạn mức, ngày sao kê và hạn thanh toán, Monny tính giúp bạn **dư nợ sao kê, số đã trả, số còn phải trả, mức tối thiểu** và hạn mức còn khả dụng. Khi thanh toán thẻ, Monny gợi ý sẵn ba mức: trả đủ sao kê, trả tối thiểu, hoặc trả toàn bộ dư nợ. Chi vượt hạn mức sẽ được hỏi lại trước khi ghi.

Tab Thu chi tách bạch **Tiền hiện có, Dư nợ thẻ và Tài sản ròng**, để bạn không lầm tưởng tiền trong hạn mức thẻ là tiền của mình.

## Và tất cả những gì một app tài chính nên có

- **Thu chi** theo ví và danh mục, so sánh với tháng trước, biểu đồ chi theo danh mục.
- **Sổ nợ cá nhân**: ai vay mình, mình vay ai, đã trả một phần bao nhiêu.
- **Thống kê** khoản trả theo tháng.
- **Khóa app** bằng mã PIN hoặc vân tay / Face ID. Có nút ẩn số tiền khi đưa máy cho người khác xem.
- **Xuất CSV** khi bạn muốn tự phân tích trên Excel / Google Sheets.
- Tiếng Việt và tiếng Anh, đơn vị **VND hoặc USD** (chọn riêng, không phụ thuộc ngôn ngữ), giao diện sáng / tối, bố cục hai cột trên máy tính bảng.

## Dữ liệu là của bạn

Monny lưu dữ liệu ngay trên điện thoại. **Không bắt buộc tạo tài khoản**: chọn "Dùng không cần tài khoản" là dùng đầy đủ tính năng. Nếu muốn, bạn có thể đăng nhập bằng email, Google hoặc Apple.

***

## Miễn phí cho nhu cầu hằng ngày

Bản miễn phí đủ cho phần lớn mọi người:

- Tối đa **10 khoản trả định kỳ**
- **2 ví** (tiền mặt, ngân hàng) cộng **1 thẻ tín dụng**
- Nhắc hạn, đánh dấu đã trả, lịch tháng
- Widget "Sắp đến hạn" trên màn hình chính và màn hình khóa
- Thống kê 6 tháng, thu chi, sổ nợ, khóa app, xuất CSV

## Monny Pro

Khi cần nhiều hơn, **Monny Pro** mở khóa:

- **Không quảng cáo**
- **Không giới hạn** khoản trả và ví
- Thống kê **12 tháng**, phân tích theo loại và top khoản chi
- **Đủ bộ widget**: lịch tuần, thêm nhanh, tiến độ trả góp, số dư ví

Chọn gói tháng, gói năm, hoặc **mua một lần dùng trọn đời**. Muốn thử trước? Xem một quảng cáo ngắn để dùng Pro miễn phí trong 24 giờ.

***

## Tải Monny

Monny sắp có mặt trên App Store và Google Play. Liên kết tải sẽ được cập nhật ngay tại trang này.

***

_Monny được làm bởi một lập trình viên độc lập, xuất phát từ chính nỗi khổ quên hạn trả góp của mình. Mỗi góp ý của bạn đều được đọc và cân nhắc nghiêm túc. Nếu Monny giúp ích cho bạn, một lượt đánh giá trên cửa hàng ứng dụng là cách ủng hộ lớn nhất._
