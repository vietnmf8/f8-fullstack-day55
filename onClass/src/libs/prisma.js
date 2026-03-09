// Lấy PrismaClient từ file onClass\generated\prisma\index.js để chọc được vào các thực thể trong schema
const { PrismaMariaDb } = require("@prisma/adapter-mariadb");
const { PrismaClient } = require("@/../generated/prisma");
const dbConfig = require("@/configs/db.config");

const adapter = new PrismaMariaDb({
    host: dbConfig.host,
    user: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.database,
    port: dbConfig.port || 3306,
});

async function updatePostsCount(tx, userId) {
    /* Mỗi lần bài post mới được tạo sẽ TẬP TRUNG cập nhật post count tại đây */
    const postsCount = await tx.post.count({
        where: {
            user_id: userId,
        },
    });

    /* Cập nhật vào field của bảng user */
    await tx.user.update({
        // Cập nhật record
        where: {
            id: userId,
        },
        // Cập nhật field
        data: {
            posts_count: postsCount,
        },
    });
}

const basePrisma = new PrismaClient({ adapter });

/* Sử dụng Interceptor */
const prisma = basePrisma.$extends({
    query: {
        post: {
            /* Tạo bài post */
            async create({ model, operation, args, query }) {
                return await basePrisma.$transaction(async (tx) => {
                    const result = await query(args); // Bản ghi đã được tạo

                    // Xử lý sau khi bản ghi đã được tạo
                    // Cập nhật đếm số lượng bài post
                    console.log(result);
                    /*  --> Trả ra bài post mới sau khi create
                {
                    id: 11,
                    user_id: 1,
                    title: 'Post 6',
                    content: 'Content 6',
                    views: null,
                    created_at: 2026-03-07T10:12:35.000Z,
                    updated_at: 2026-03-07T10:12:35.000Z
                }
                */
                    await updatePostsCount(tx, result.user_id);

                    return result;
                });
            },

            /* Xoá bài post */
            async delete({ model, operation, args, query }) {
                return await basePrisma.$transaction(async (tx) => {
                    const result = await query(args);
                    console.log(result);
                    await updatePostsCount(tx, result.user_id);

                    return result;
                });
            },
        },
    },
});

module.exports = prisma;
module.exports = prisma;
