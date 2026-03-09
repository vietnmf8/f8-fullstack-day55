/* =============================================================================
Bài 1: Tính tổng doanh thu của hệ thống:
Khi viết query để tính tổng tiền đơn hàng: Bảng order_items chưa lưu giá tại thời điểm mua hàng. Khi giá sản phẩm thay đổi, tổng tiền đơn hàng cũ bị tính sai.
=============================================================================
*/

-- Thêm cột price_at_purchase để lưu giá tại thời điểm mua
ALTER TABLE order_items
ADD COLUMN price_at_purchase DECIMAL(10, 2) AFTER quantity

-- Cập nhật giá từ bảng products vào bảng order_items
UPDATE order_items oi
JOIN products p ON p.id = oi.product_id
SET oi.price_at_purchase = p.current_price

-- Tính tổng doanh thu dựa trên giá đã chốt lúc mua
-- 262.700.000
SELECT SUM(quantity * price_at_purchase) AS total_revenue
FROM order_items


/* =============================================================================
BÀI 2: Lấy ra 5 khách hàng chi tiêu nhiều nhất trong tháng 1/2026
=============================================================================
*/

SELECT u.id, u.full_name, SUM(oi.quantity * oi.price_at_purchase) AS total_spent
FROM users u
JOIN orders o ON u.id = o.user_id
JOIN order_items oi ON o.id = oi.order_id
WHERE o.status = "completed"
AND o.order_date BETWEEN '2026-01-01 00:00:00' AND '2026-01-31 23:59:59'
GROUP BY u.id
ORDER BY total_spent DESC
LIMIT 5

/* =============================================================================
BÀI 3: Lấy ra 5 user có số lượng bình luận nhiều nhất trong tháng 1/2026
=============================================================================
*/

SELECT u.id, u.full_name, COUNT(c.id) AS comment_count
FROM users u
JOIN comments c ON c.user_id = u.id
WHERE c.created_at >= '2026-01-01' AND c.created_at <= '2026-01-31'
GROUP BY u.id
ORDER BY comment_count DESC
LIMIT 5

/* =============================================================================
BÀI 4: Lấy ra tất cả sản phẩm kèm số lượng bình luận
=============================================================================
*/

SELECT p.id, p.name, p.current_price, COUNT(c.id) AS total_comments
FROM products p
LEFT JOIN comments c ON p.id = c.product_id
GROUP BY p.id
ORDER BY total_comments DESC


/* =============================================================================
Bài 5: Lấy ra các khách hàng có tổng chi tiêu lớn hơn mức chi tiêu trung bình
=============================================================================
*/
 
-- Tổng chi tiêu của từng user
WITH UserSpending AS (
	SELECT u.id, u.full_name, SUM(oi.quantity * oi.price_at_purchase) AS total_spent
	FROM users u
	JOIN orders o ON o.user_id = u.id
	JOIN order_items oi ON oi.order_id = o.id
	WHERE o.status = 'completed' AND o.order_date LIKE '2026-01%'
	GROUP BY u.id
)

-- Tính trung bình cộng
SELECT *, (SELECT AVG(total_spent) FROM UserSpending) AS average_spending
FROM UserSpending
WHERE total_spent > (SELECT AVG(total_spent) FROM UserSpending)


/* =============================================================================
Bài 6: Với mỗi danh mục, tìm sản phẩm có tổng số lượng bán ra nhiều nhất
=============================================================================
*/

-- Đánh số thứ tự sản phẩm bán chạy nhất trong mỗi Category
WITH ranked_products AS (
	SELECT p.category, p.name, SUM(oi.quantity) AS total_sold,
	ROW_NUMBER() OVER(PARTITION BY p.category ORDER BY SUM(oi.quantity) DESC) as rn
	FROM products p
	JOIN order_items oi ON p.id = oi.product_id
	GROUP BY p.id
)

-- Lấy ra sản phẩm bán chạy nhất trong mỗi Category
SELECT category, name, total_sold
FROM ranked_products
WHERE rn = 1


/* =============================================================================
Bài 7: Tạo một báo cáo tổng hợp cho từng khách hàng
=============================================================================
*/

SELECT 
    u.full_name,
    COUNT(DISTINCT o.id) AS total_orders,
    SUM(oi.quantity * oi.price_at_purchase) AS total_spent,
    (SELECT COUNT(*) FROM comments WHERE user_id = u.id AND created_at LIKE '2026-01%') AS total_comments,
    SUM(oi.quantity * oi.price_at_purchase) / COUNT(DISTINCT o.id) AS avg_order_value
FROM users u
JOIN orders o ON u.id = o.user_id
JOIN order_items oi ON o.id = oi.order_id
WHERE o.order_date LIKE '2026-01%' AND o.status = 'completed'
GROUP BY u.id
ORDER BY total_spent DESC;



/* =============================================================================
Bài 8: Tìm các sản phẩm chưa từng được bán
=============================================================================
*/

SELECT id, name, current_price, category
FROM products
WHERE id NOT IN (SELECT DISTINCT product_id FROM order_items);


/* =============================================================================
Bài 9: Tính doanh thu theo từng tháng
=============================================================================
*/

SELECT 
	DATE_FORMAT(o.order_date, '%m/%Y') AS month_year,
	SUM(oi.quantity * oi.price_at_purchase) AS monthly_revenue,
	COUNT(DISTINCT o.id) AS order_count,
	SUM(oi.quantity * oi.price_at_purchase) / COUNT(DISTINCT o.id) AS avg_order_value
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
WHERE o.status = 'completed'
GROUP BY month_year;



/* =============================================================================
Bài 10: Tìm khách hàng trung thành
=============================================================================
*/

SELECT 
    u.full_name, 
    COUNT(DISTINCT o.id) AS order_count, 
    SUM(oi.quantity * oi.price_at_purchase) AS total_spent
FROM users u
JOIN orders o ON u.id = o.user_id
JOIN order_items oi ON o.id = oi.order_id
WHERE o.order_date LIKE '2026-01%' AND o.status = 'completed'
GROUP BY u.id
HAVING order_count >= 2 AND total_spent >= 30000000;
