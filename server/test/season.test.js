import test from "node:test"
import assert from "node:assert/strict"
import { currentSeason } from "../src/domain/Season.js"

// Dates during the regular season belong to the year the season began
test("currentSeason returns the current year from March onward", () => 
    {
        assert.equal(currentSeason(new Date(2026, 8, 10)), 2026) // (september)
        assert.equal(currentSeason(new Date(2026, 11, 2)), 2026) // (december)
        assert.equal(currentSeason(new Date(2027, 2, 1)), 2027) // (march)
    }
)
// January and February belong to the prior year's season (A-04)
test("currentSeason returns the prior year in January and February", () => 
    {
        assert.equal(currentSeason(new Date(2027, 0, 1)), 2026) // (jan 1st)
        assert.equal(currentSeason(new Date(2027, 1, 28)), 2026) // (feb 28th)
    }
)