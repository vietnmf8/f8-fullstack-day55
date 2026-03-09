// Vai trò của service:
//  - Chỉ tập trung nhận tham số xử lý logic
//  - Nó cũng có thể tương tác với model
// * Giải quyết: Controller không phải tương tác với Model nữa

const prisma = require("@/libs/prisma");
const postModel = require("@/models/post.model");
// const paginationService = require("./pagination.service");

class PostService {
    // model = postModel;
    // constructor() {
    //     // Thêm phương thức mới vào instance riêng biệt
    //     paginationService.apply(this);
    // }

    /* Lấy ra tổng số bài posts của mỗi user (group by users) */
    async findPostGroupByUserId() {
        const posts = await prisma.post.groupBy({
            by: ["user_id"],
            _count: {
                _all: true,
            },
        });

        return posts;
    }

    // async findAll() {
    //     const posts = await prisma.post.findMany({
    //         /* Lấy ra trường cụ thể */
    //         select: {
    //             id: true,
    //             title: true,
    //             created_at: true,
    //             user: {
    //                 select: {
    //                     // Khi select mà sử dụng quan hệ => tự động include
    //                     id: true,
    //                     name: true,
    //                     email: true,
    //                 },
    //             },
    //         },
    //     });
    //     return posts;
    // }

    async findAll() {
        const posts = await prisma.post.findMany();
        return posts;
    }

    async findOne(id) {
        const post = await prisma.post.findUniqueOrThrow({
            select: {
                id: true,
                title: true,
                content: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                comments: {
                    select: {
                        id: true,
                        content: true,
                        created_at: true,
                        updated_at: true,
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
            where: {
                id: parseInt(id),
            },
        });

        return post;
    }
}

// Khởi tạo object và export object đó ra
module.exports = new PostService();
