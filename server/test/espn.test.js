import test from "node:test"
import assert from "node:assert/strict"
import { toMatchup, toScore } from "../src/sports/espn.js"
import { MatchupStatus } from "../src/domain/MatchupStatus.js"

// Build a minimal ESPN event (Steelers at Bengals, Nov 15), listing the away team first on purpose
function espnEvent(state, homeScore = "38", awayScore = "18")
{
    return {
        id : "401873064",
        season : { year : 2026 },
        week : { number : 10 },
        date : "2026-11-16T01:20Z",
        status : { type : { state } },
        competitions : [ {
            competitors : [
                { homeAway : "away", score : awayScore, team : { id : "23" } },
                { homeAway : "home", score : homeScore, team : { id : "4" } }
            ]
        } ]
    }
}

// A finished game keeps its scores as numbers
test("toMatchup maps a final ESPN event", () => {
    const matchup = toMatchup(espnEvent("post"))
    assert.equal(matchup.externalId, "401873064")
    assert.equal(matchup.season, 2026)
    assert.equal(matchup.week, 10)
    assert.equal(matchup.homeTeamExternalId, "4")
    assert.equal(matchup.awayTeamExternalId, "23")
    assert.equal(matchup.homeScore, 38)
    assert.equal(matchup.awayScore, 18)
    assert.equal(matchup.status, MatchupStatus.FINAL)
    assert.ok(matchup.startTime instanceof Date)
})

// A game that has not begun has no score yet
test("toMatchup leaves scores null for scheduled games", () => {
    const matchup = toMatchup(espnEvent("pre", "0", "0"))
    assert.equal(matchup.status, MatchupStatus.SCHEDULED)
    assert.equal(matchup.homeScore, null)
    assert.equal(matchup.awayScore, null)
})

// A game in progress shows its current score
test("toMatchup maps an in-progress game", () => {
    const matchup = toMatchup(espnEvent("in", "7", "10"))
    assert.equal(matchup.status, MatchupStatus.IN_PROGRESS)
    assert.equal(matchup.homeScore, 7)
    assert.equal(matchup.awayScore, 10)
})

// Scores are converted from strings, except before a game begins
test("toScore converts scores and hides them before kickoff", () => {
    assert.equal(toScore("24", MatchupStatus.FINAL), 24)
    assert.equal(toScore("0", MatchupStatus.IN_PROGRESS), 0)
    assert.equal(toScore("0", MatchupStatus.SCHEDULED), null)
})