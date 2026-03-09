const pool = require("@/configs/database.config");
const prisma = require("@/libs/prisma");

class User {
    /* Tìm tất cả bản ghi */
    async findAll(limit, offset) {
        // const query = `select * from users limit ? offset ?;`;
        // const [rows] = await pool.query(query, [limit, offset]);

        /* Sẽ không có model nữa */
        /* Phần này nên nằm trong service */
        /* Lấy ra tổng số bài post của từng user */

        /*  - Tầng DB: dùng find (Vì "tìm": nghĩa là kết quả có kết có hoặc không)
            - còn "get": thì thường ngụ ý rằng chắc chắn tồn tại
        */

        // Lấy ra danh sách users
        const users = await prisma.user.findMany();

        // Lấy ra tổng số bài posts của mỗi user (group by users)
        const posts = await prisma.post.groupBy({
            by: ["user_id"],
            _count: {
                _all: true,
            },
        });

        /* Cấu trúc lại cho đẹp
            - Phần này sinh ra để format, chuyển đổi cho dữ liệu đẹp hơn 
            > Nó nên nằm ở phần transformers
        */
        // Cách này vòng lặp trong vòng lặp => hiệu suất kém
        // const response = users.map((user) => {
        //     const post = posts.find((post) => post.user_id === user.id);
        //     return {
        //         ...user,
        //         posts_count: post._count._all,
        //     };
        // });

        // Cách 2: Map, lấy user_id làm key
        const postUser = posts.reduce((result, post) => {
            return {
                ...result,
                [post.user_id]: post,
            };
        }, {});

        /* Kỳ vọng:
            {
            '1': { _count: { _all: 3 }, user_id: 1 },
            '2': { _count: { _all: 1 }, user_id: 2 },
            '3': { _count: { _all: 1 }, user_id: 3 }
            }
        */
        const response = users.map((user) => {
            const post = postUser[user.id]; // Chọc thẳng qua khoá user.id
            return {
                ...user,
                posts_count: post._count._all,
            };
        });
        return response;
    }

    /* Đếm bản ghi */
    async count() {
        const query = `SELECT count(*) as count FROM users`;
        const [rows] = await pool.query(query);
        return rows[0].count;
    }

    /* Tìm một bản ghi */
    async findOne(id) {
        // const query = `SELECT id, email, password, created_at FROM users WHERE id = ?`;
        // const [rows] = await pool.query(query, [id]);
        // return rows[0];

        const user = await prisma.user.findUniqueOrThrow({
            where: {
                id,
            },
            // Quan hệ với bảng post
            include: {
                posts: {
                    where: {
                        id: {
                            lt: 3, // less then: Nhỏ hơn | less then equal: Nhỏ hơn bằng
                        },
                    },
                    orderBy: {
                        id: "desc",
                    },
                },
                refreshTokens: true,
            },
        });

        return user;
    }

    /* Tìm user theo Email */
    async findByEmail(email) {
        const query = `SELECT id, email, password, email_verified_at FROM users WHERE email = ?`;
        const [rows] = await pool.query(query, [email]);
        return rows[0];
    }

    /* Tạo bản ghi */
    async create(email, password) {
        const query = `INSERT INTO users (email, password) values (?, ?)`;
        const [{ insertId }] = await pool.query(query, [email, password]);
        return insertId;
    }

    /* Tìm kiếm user theo email để thêm vào conversation */
    async searchByEmail(queryStr, currentUserId) {
        const query = `
        SELECT id, email FROM users
        WHERE email LIKE ? AND id != ?
        LIMIT 10
    `;
        const [rows] = await pool.query(query, [
            `%${queryStr}%`,
            currentUserId,
        ]);
        return rows;
    }

    /* Cập nhật trạng thái xác thực email */
    async updateVerifyEmail(id) {
        const query = `UPDATE users SET email_verified_at = now() WHERE id = ?`;
        await pool.query(query, [id]);
    }

    /* Lấy ra user đã verify email */
    async findByVerifyEmail(id) {
        const query = `SELECT count(*) AS count FROM users WHERE id = ? AND email_verified_at IS NOT NULL`;
        const [[{ count }]] = await pool.query(query, [id]);
        return count;
    }

    /* Cập nhật mật khẩu mới */
    async updatePassword(id, hashedPassword) {
        const query = `UPDATE users SET password = ? WHERE id = ?`;
        await pool.query(query, [hashedPassword, id]);
    }
}

module.exports = new User();
