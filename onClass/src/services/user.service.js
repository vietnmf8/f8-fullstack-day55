// Vai trò của service:
//  - Chỉ tập trung nhận tham số xử lý logic
//  - Nó cũng có thể tương tác với model
// * Giải quyết: Controller không phải tương tác với Model nữa

const userModel = require("@/models/user.model");
const paginationService = require("./pagination.service");
const prisma = require("@/libs/prisma");

class UserService {
    // model = userModel;
    // constructor() {
    //     // Thêm phương thức mới vào instance riêng biệt
    //     paginationService.apply(this);
    // }

    /**
     * Không dùng model nữa
     */

    /* Lấy ra danh sách users */
    async findAll() {
        /* Test logic tạo */
        // await prisma.post.create({
        //     data: {
        //         title: "Post 6",
        //         content: "Content 6",
        //         user_id: 1,
        //     },
        // });

        // await prisma.post.delete({
        //     where: {
        //         id: 15,
        //     },
        // });

        const users = await prisma.user.findMany({
            // Kiểm soát đầu ra
            select: {
                id: true,
                email: true,
                name: true,
                score: true,
                posts_count: true,
                email_verified_at: true,
                created_at: true,
            },
        });
        return users;
    }

    async findOne(id) {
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
}

// Khởi tạo object và export object đó ra
module.exports = new UserService();
