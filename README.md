# LostIsland

Tựa game sinh tồn **2D Top-Down Pixel Art** chạy trực tiếp trên trình duyệt (HTML5 Canvas + Vanilla ES Modules), lấy bối cảnh một hòn đảo nhiệt đới thanh bình sau cơn bão.

## Tính năng nổi bật

- **6 vùng sinh thái liền mạch:** Bãi cát & vùng nước nông, Mũi đá & rạn san hô biển sâu, Thung lũng đất màu ven suối & hồ nước ngọt, Rừng dừa & rừng rậm nhiệt đới, Vách đá & mỏ khoáng nhỏ có hang trú ẩn, Mũi tàu đắm & rương cổ.
- **Hệ sinh thái động vật sống động:** Cua biển bò ngang chạy vào hang, hải âu đậu cọc gỗ cất cánh khi lại gần, rùa biển, bóng cá bơi thật dưới mặt nước, gà rừng, thỏ đảo, lợn rừng (có tập tính phá vườn không rào), bướm ban ngày, đom đóm phát sáng ban đêm và **Chú Vẹt Đảo** có thể cho ăn, kết bạn đồng hành và dẫn đường tìm kho báu.
- **Hệ thống Làm Nông đầy đủ:** 8 loại cây trồng (Khoai lang đảo, Dứa đảo, Dưa hấu, Cà chua rừng, Lúa mì dại, Nha đam thảo mộc, Cà phê đảo, Quả mọng rừng) với 4 giai đoạn sinh trưởng rõ nét, bình tưới múc nước từ suối/giếng/máng mưa, trời mưa tự động tưới ruộng, phân bón tự nhiên tăng tốc độ và tỷ lệ nông sản **Chất lượng Vàng ★**, hàng rào tre & bù nhìn rơm bảo vệ vườn.
- **Hệ thống Câu Cá 16 loài theo sinh thái:** Phân chia theo địa điểm (Biển nông / Biển sâu rạn san hô / Suối & hồ nước ngọt), thời điểm trong ngày và thời tiết (Mực phát sáng ban đêm, Lươn suối chỉ xuất hiện khi trời mưa), lực quăng phao, mini-game kéo cá tương tác, mồi câu, 3 cấp cần câu và **Sổ Tay Cá** lưu kích thước kỷ lục (cm).
- **Nấu ăn, Xây dựng & Kết thúc mở:** Chế biến 9+ món ăn/thức uống kết hợp trên lửa trại & giàn phơi cá, dựng lều lá, chòi gỗ, rương đồ, đèn lồng, ghế gỗ nghỉ chân, giếng nước, bàn chế tạo, nâng cấp 3 cấp dụng cụ (Gỗ/Tre -> Đá -> Sắt) và hoàn thiện **Chiếc Bè Gỗ 4 giai đoạn** cùng 6 bức thư trong chai thủy tinh.

## Cách chạy cục bộ

Chạy bất kỳ static server nào trong thư mục gốc của dự án:

```bash
npx serve .
```

hoặc bằng Node.js / Python:

```bash
python -m http.server 8080
```

Sau đó mở `http://localhost:8080` trên trình duyệt.

## Điều khiển

- `W A S D` hoặc phím mũi tên: Di chuyển
- `Chuột trái` / `Space`: Dùng công cụ, trồng cây, giữ để canh lực quăng cần & kéo cá
- `E` / `F`: Tương tác (rung cây, nhặt đồ, hái trái, nấu ăn, ngủ, ngồi ghế, đóng bè, cho thú ăn)
- `1–9` hoặc cuộn chuột: Chọn ô trên thanh đồ nhanh
- `I` / `Tab`: Túi hành trang • `C`: Chế tạo & Nấu ăn • `J`: Sổ tay cá • `L`: Thư trong chai • `M`: Bản đồ đảo

## Bản quyền Asset

Xem chi tiết nguồn asset CC0 (Kenney.nl & OpenGameArt.org) tại [assets/CREDITS.md](assets/CREDITS.md).
