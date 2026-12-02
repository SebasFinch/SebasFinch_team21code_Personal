import mongoose from "mongoose"

const MIN_BODY_LENGTH = 1
const MAX_BODY_LENGTH = 500
const DEFAULT_PRIORITY = 0

const messageSchema = new mongoose.Schema
(
    {
        // record the thread this message belongs to
        thread:
        {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Thread",
            required : true
        },
        // record the user this message belongs to
        user:
        {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User",
            required : true
        },
        // the body of the message
        body:
        {
            type : String,
            required : true,
            trim : true,
            minlength : MIN_BODY_LENGTH,
            maxlength : MAX_BODY_LENGTH
        },
        // the priority of the message that determines where in the thread it should live
        priority:
        {
            type : Number,
            default : DEFAULT_PRIORITY
        }
    },
    {
        timestamps : true
    }
)

// Order a thread's message by newest first, or by priority THEN newest
messageSchema.index({ thread : 1, createdAt : -1})
messageSchema.index({ thread : 1, priority : -1, createdAt : -1})

export const Message = mongoose.model("Message", messageSchema)
