import mongoose from "mongoose"
import { User } from "../src/models/User.js"
import { Thread } from "../src/models/Thread.js"
import { Message } from "../src/models/Message.js"
import { getThreadMessages } from "../src/services/messages.js"

await mongoose.connect(process.env.MONGODB_URI)

const user = await User.findOneAndUpdate(
    { username : "page_tester" },
    { $setOnInsert : { username : "page_tester", passwordHash : "not-a-real-hash" } },
    { upsert : true, returnDocument : "after" }
)
const thread = await Thread.findOne()

await Message.deleteMany({ thread : thread._id })
for(let i = 1; i <= 5; i++)
{
    await Message.create({ thread : thread._id, user : user._id, body : `Message ${i}` })
}

const first = await getThreadMessages(thread._id, { limit : 2 })
console.log("Page 1:", first.map(message => message.body))

const second = await getThreadMessages(thread._id, { limit : 2, before : first.at(-1)._id })
console.log("Page 2:", second.map(message => message.body))

console.log("Author:", first[0].user.username)

await Message.deleteMany({ thread : thread._id })
await User.deleteOne({ _id : user._id })
await mongoose.disconnect()