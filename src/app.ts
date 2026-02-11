import "reflect-metadata"
import { DataSource, DataSourceOptions, In } from "typeorm"
import { Post } from "./entity/Post"
import { PostDetails } from "./entity/PostDetails"
import { PostCategory } from "./entity/PostCategory"
import { PostMetadata } from "./entity/PostMetadata"
import { PostImage } from "./entity/PostImage"
import { PostInformation } from "./entity/PostInformation"
import { PostAuthor } from "./entity/PostAuthor"

const options: DataSourceOptions = {
    type: "sqljs",
    synchronize: true,
    logging: ["query", "error"],
    entities: [
        Post,
        PostDetails,
        PostCategory,
        PostMetadata,
        PostImage,
        PostInformation,
        PostAuthor,
    ],
}

const dataSource = new DataSource(options)
dataSource
    .initialize()
    .then(async (dataSource) => {
        const category = new PostCategory()
        category.name = "post category"

        const details = new PostDetails()
        details.authorName = "Umed"
        details.comment = "about post"
        details.metadata = "post,details,one-to-one"

        const post = new Post()
        post.text = "Hello how are you?"
        post.title = "hello"
        post.details = details

        const secondPost = new Post()
        secondPost.text = "Hello how are you? I am fine"
        secondPost.title = "hello again"
        secondPost.details = details
        secondPost.category = category

        const categoryRepository = dataSource.getRepository(PostCategory)
        const postRepository = dataSource.getRepository(Post)

        const createdCategory = await categoryRepository.save(category)
        post.categoryId = createdCategory.id

        console.log("Post object:", post)
        /*
        Saving a post. Post category id is:  
        Post {
            text: 'Hello how are you?',
            title: 'hello',
            details: PostDetails {
                authorName: 'Umed',
                comment: 'about post',
                metadata: 'post,details,one-to-one'
            },
            categoryId: 1
        }
        */

        await postRepository
            .save(post)
            .then(() => console.log("Post has been saved"))
            .catch((error) => console.log("Cannot save. Error: ", error))

        /*
        query: BEGIN TRANSACTION
        query: INSERT INTO "sample3_post_details"("id", "authorName", "comment", "metadata") VALUES (NULL, ?, ?, ?) -- PARAMETERS: ["Umed","about post","post,details,one-to-one"]
        query: SELECT last_insert_rowid()
        query: INSERT INTO "sample3_post"("id", "title", "text", "categoryId", "detailsId", "imageId", "metadataId", "informationId", "authorId") VALUES (NULL, ?, ?, NULL, 1, NULL, NULL, NULL, NULL) -- PARAMETERS: ["hello","Hello how are you?"]
        query: SELECT last_insert_rowid()
        query: COMMIT
        */

        // 1st Problem: It is not saving categoryId = 1

        await postRepository.find({where: { detailsIds: In([1]) }}).then((posts) => {
            console.log("All posts from the db: ", posts)
        })
        .catch((error) => console.log("Cannot find. Error: ", error))

        // 2nd Problem: It says that detailsIds does not exist, the same thing happens with categoryId.

        /*
        Error:  EntityPropertyNotFoundError: Property "detailsIds" was not found in "Post". Make sure your query is correct.
            at SelectQueryBuilder.buildWhere (/Users/user/Projects/typeorm-11956/node_modules/typeorm/query-builder/SelectQueryBuilder.js:2513:27)
            at SelectQueryBuilder.applyFindOptions (/Users/user/Projects/typeorm-11956/node_modules/typeorm/query-builder/SelectQueryBuilder.js:1818:40)
            at SelectQueryBuilder.setFindOptions (/Users/user/Projects/typeorm-11956/node_modules/typeorm/query-builder/SelectQueryBuilder.js:71:14)
            at SqljsEntityManager.find (/Users/user/Projects/typeorm-11956/node_modules/typeorm/entity-manager/EntityManager.js:553:14)
            at Repository.find (/Users/user/Projects/typeorm-11956/node_modules/typeorm/repository/Repository.js:234:29)
            at /Users/user/Projects/typeorm-11956/src/app.js:79:26
            at Generator.next (<anonymous>)
            at fulfilled (/Users/user/Projects/typeorm-11956/src/app.js:5:58)
        */

        // TEST WITH CATEGORY
        await postRepository
            .save(secondPost)
            .then(() => console.log("Second post has been saved"))
            .catch((error) => console.log("Cannot save. Error: ", error))

        await postRepository.find({where: { categoryId: 1 }}).then((posts) => {
            console.log("All posts from the db: ", posts)
        })

        /*
        Error:  EntityPropertyNotFoundError: Property "categoryId" was not found in "Post". Make sure your query is correct.
            at SelectQueryBuilder.buildWhere (/Users/user/Projects/typeorm-11956/node_modules/typeorm/query-builder/SelectQueryBuilder.js:2513:27)
            at SelectQueryBuilder.applyFindOptions (/Users/user/Projects/typeorm-11956/node_modules/typeorm/query-builder/SelectQueryBuilder.js:1818:40)
            at SelectQueryBuilder.setFindOptions (/Users/user/Projects/typeorm-11956/node_modules/typeorm/query-builder/SelectQueryBuilder.js:71:14)
            at SqljsEntityManager.find (/Users/user/Projects/typeorm-11956/node_modules/typeorm/entity-manager/EntityManager.js:553:14)
            at Repository.find (/Users/user/Projects/typeorm-11956/node_modules/typeorm/repository/Repository.js:234:29)
            at /Users/user/Projects/typeorm-11956/src/app.js:106:26
            at Generator.next (<anonymous>)
            at fulfilled (/Users/user/Projects/typeorm-11956/src/app.js:5:58)
        */
    })
    .catch((error) => console.log("Error: ", error))
