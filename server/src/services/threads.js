import { Thread } from "../models/Thread.js"

// REMEMBER: each matchup shall only ever have one thread. No more, no less
export async function ensureThreads(matchupIds)
{
    const operations = matchupIds.map(matchupId =>
        (
            {
                updateOne:
                {
                    filter : { matchup : matchupId},
                    update : { $setOnInsert : { matchup : matchupId } },
                    upsert : true
                }
            }
        )
    )

    if(operations.length > 0) await Thread.bulkWrite(operations)
}