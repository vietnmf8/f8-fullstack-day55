// /**
//  * Chuyển đổi format liên quan đến user trước khi trả về Client
//  * Là lớp mà trước khi trả về dữ liệu cho Client
//  * Còn quyết định là trả về trường gì
//  * Ý nghĩa: Trả về dữ liệu đẹp và đồng nhất
//  */
// class UserTransformer {
//     transformWithPostCount(users, posts) {
//         /* Map, lấy user_id làm key */
//         const postUser = posts.reduce((result, post) => {
//             return {
//                 ...result,
//                 [post.user_id]: post,
//             };
//         }, {});

//         /* Làm đẹp dữ liệu */
//         const response = users.map((user) => {
//             const post = postUser[user.id]; // Chọc thẳng qua khoá user.id
//             // Kiểm soát & cho biết đầu ra
//             // Dễ dàng sửa tên field trả về
//             return {
//                 id: user.id,
//                 email: user.email,
//                 name: user.name,
//                 score: user.score,
//                 email_verified_at: user.email_verified_at,
//                 created_at: user.created_at,
//                 posts_count: post._count._all,
//             };
//         });
//         return response;
//     }
// }

// module.exports = new UserTransformer();

/**
 * Chuyển đổi format liên quan đến user trước khi trả về Client
 * Là lớp mà trước khi trả về dữ liệu cho Client
 * Còn quyết định là trả về trường gì
 * Ý nghĩa: Trả về dữ liệu đẹp và đồng nhất
 */
class UserTransformer {
    transform(users) {
        return users;
    }
}

module.exports = new UserTransformer();
