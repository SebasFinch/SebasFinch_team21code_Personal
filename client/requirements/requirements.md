# Engineering Requirements - Ball Knowledge Bulletin

---

## Requirements Overview:

- **(1)** - System Context

- **(2)** - Functional Requirements

- **(3)** - Non-functional Requirements

- **(4)** - Acceptance Criteria

- **(5)** - Assumptions and unresolved questions

- **(6)** - Traceability

---

### (1) - System Context

#### System Boundary:

...

#### Boundary Exclusions:

...

#### Major Actors:

...

#### External Systems:

- **ESPN Public API:** The external sports data endpoint from which *Ball Knowledge Bulletin* retrieves NFL team, schedule, and score data (BK-FR-01). The API is publicly accessible, requires no authentication, and is undocumented by ESPN.

---

### (2) - Functional Requirements

The following functional requirements define and outline the observable behaviors that *Ball Knowledge Bulletin* shall perform and exhibit. Each requirement is sourced from, ordered by, and in agreement with the deliverables defined in Section **(4)** of the Statement of Work, i.e. D10–D44. In defining these functional requirements, each application deliverable is recognized and further fleshed-out by at least one functional requirement.

Each of the following functional requirements consists of the following:

- **FR Statement:** This is the explicit promise that the system will uphold, such that this promise can be evaluated as either satisfactory or non-satisfactory.

- **Traces to:** This is how the functional requirement will remain accountable through its traceability to its source-deliverable(s).

- **Priority:** This is how we will determine the implications of a satisfactory or non-satisfactory fulfillment of the FR Statement; this will happen in one of two ways:
  
  - **Minimum Viable Product (MVP):** in this case, requirements must be satisfied for the project to be accepted.
  
  - **Optional:** in this case, requirements may be deferred should they interfere with implementation of MVP-priority functional requirements, testing, or verification.

Where a requirement references an unresolved question (e.g. Q-05), the referenced detail shall be determined in Section **(5)** prior to implementation of said requirement.

#### BK-FR-01 - NFL Data Retrieval

- **FR Statement:** Ball Knowledge Bulletin shall retrieve data required to determine NFL team, schedule, and score data from an external sports data endpoint.

- **Traces to:** D10

- **Priority:** MVP

#### BK-FR-02 - NFL Data Storage

- **FR Statement:** Ball Knowledge Bulletin shall store retrieved NFL data such that it can be reused without retrieving it from the endpoint again.

- **Traces to:** D10

- **Priority:** MVP

#### BK-FR-03 - NFL Data Aggregation

- **FR Statement:** Ball Knowledge Bulletin shall aggregate retrieved NFL data into Team, Schedule, and Matchup data before it is stored.

- **Traces to:** D11

- **Priority:** MVP

#### BK-FR-04 - NFL Data Validation

- **FR Statement:** Ball Knowledge Bulletin shall validate its data aggregate such that any retrieved records missing data required for creating a Team, Schedule, or Matchup are discarded.

- **Traces to:** D11

- **Priority:** MVP

#### BK-FR-05 - Team Data

- **FR Statement:** Ball Knowledge Bulletin shall store each NFL Team with its name and unique identifier, allowing the Team to be retrieved at-will.

- **Traces to:** D20

- **Priority:** MVP

#### BK-FR-06 - Schedule Data

- **FR Statement:** Ball Knowledge Bulletin shall store the schedule of the NFL season such that the season contains the regular season organized by weeks where each week contains a set of Matchups, allowing the schedule of any individual Team to be retrieved at-will.

- **Traces to:** D21

- **Priority:** MVP

#### BK-FR-07 - Matchup Data

- **FR Statement:** Ball Knowledge Bulletin shall store each Matchup as a pair of two Teams within a given week of the NFL season, with its scheduled time, its score or result (once available), and a unique identifier, allowing the Matchup to be retrieved at-will.

- **Traces to:** D22

- **Priority:** MVP

#### BK-FR-08 - Matchup Pages

- **FR Statement:** Ball Knowledge Bulletin shall provide a unique page for each Matchup, reachable by its identifier, with information regarding the Matchup available to the user.

- **Traces to:** D30

- **Priority:** MVP

#### BK-FR-09 - Team Matchup Threads

- **FR Statement:** Ball Knowledge Bulletin shall provide exactly one thread on each Matchup page, such that messages sent in one Matchup's thread do not appear in another Matchup's thread.

- **Traces to:** D31

- **Priority:** MVP

#### BK-FR-10 - Matchup Thread Limited Persistence

- **FR Statement:** Ball Knowledge Bulletin shall open each Matchup Thread a defined period before its Matchup, keep it open during the Matchup, and close it a defined period after the Matchup ends, as defined in Q-05.

- **Traces to:** D32

- **Priority:** MVP

#### BK-FR-11 - Matchup Thread Messages

- **FR Statement:** On Ball Knowledge Bulletin, Team Matchup Thread Messages shall be stored uniquely with their associated user, timestamp, and Matchup; these Messages shall remain retrievable even after the user returns to the thread.

- **Traces to:** D33

- **Priority:** MVP

#### BK-FR-12 - Team Matchup Thread Message Priority

- **FR Statement:** Ball Knowledge Bulletin shall display Team Matchup Thread Messages in order of message priority, as defined in Q-04.

- **Traces to:** D34

- **Priority:** Optional

#### BK-FR-13 - User Identification

- **FR Statement:** Ball Knowledge Bulletin shall uniquely identify users such that they can register, login, and be identified for purposes of interacting with Team Matchup Threads; login attempts with invalid credentials shall be rejected.

- **Traces to:** D40

- **Priority:** MVP

#### BK-FR-14 - User Favorite Team Selection & Representation

- **FR Statement:** Ball Knowledge Bulletin shall enable users to select one of the stored Teams as their favorite, and represent that alongside their user identification.

- **Traces to:** D41

- **Priority:** MVP

#### BK-FR-15 - User Accessibility of Team Matchup Data on Team Matchup Page

- **FR Statement:** Ball Knowledge Bulletin shall make Team Matchup Data on the Team Matchup Page available to all registered users.

- **Traces to:** D42

- **Priority:** MVP

#### BK-FR-16 - User Matchup Thread Participation

- **FR Statement:** Ball Knowledge Bulletin shall make each open Team Matchup Thread available to all registered users such that each user can view, send, and receive messages, with new messages appearing without a page refresh.

- **Traces to:** D43

- **Priority:** MVP

#### BK-FR-17 - Personalized User Dashboard

- **FR Statement:** Ball Knowledge Bulletin shall display each registered user's dashboard with scores, results, and upcoming Matchups, prioritizing Matchups involving their favorite Team.

- **Traces to:** D44

- **Priority:** MVP

---

### (3) - Non-functional Requirements

#### BK-NFR-01 - Message Length

- **NFR Statement:** Ball Knowledge Bulletin shall reject Team Matchup Thread Messages that are empty or exceed 500 characters once leading and trailing whitespace is removed.

- **Traces to:** D33, BK-FR-11

- **Priority:** MVP

#### BK-NFR-02 - Message History Paging

- **NFR Statement:** Ball Knowledge Bulletin shall retrieve Team Matchup Thread Messages in pages of no more than 100 Messages, newest first, such that retrieving a page does not require retrieving the entire thread.

- **Traces to:** D33, BK-FR-11

- **Priority:** MVP

---

### (4) - Acceptance Criteria

#### AC-0...

[Include Acceptance Criteria Here]

---

### (5) - Assumptions and Unresolved Questions

#### Unresolved Questions

- **Q-01:** How long shall stored NFL data be considered current before it is retrieved again (from the data source), and does this differ between team, schedule, and score data?
  - **Proposed Resolution:** Stored NFL data shall be retrieved again upon application startup and once daily thereafter. Team, schedule, and score data share this refresh period, as schedule and score data are retrieved together from the same data source. Consequently, scores are not updated live and may be up to one day old.
    - **Status:** Implemented on the `proposal/espn-provider` branch of the code repository, pending team approval.

- **Q-02:** What does it mean for data to be discarded when information is missing, and what shall be done as a result?
  - **Proposed Resolution:** A retrieved Matchup is discarded, and not stored, when either of its Teams cannot be identified among the stored Teams. Discarded records are not retried until the next scheduled retrieval.

- **Q-03:** How should matchups handle Bye-Weeks?
  - **Proposed Resolution:** No special handling is required. The data source provides no Matchup for a Team during its bye week, such that a week's schedule simply contains fewer Matchups (e.g. 13 Matchups in Week 11 of the 2026 season).

- **Q-04:** What should be the exact formula for message priority?

- **Q-05:** How long before and after a Matchup shall its thread be open, and shall the thread follow the scheduled or actual game time if a game is delayed?
    - **Proposed Resolution:** A Matchup Thread opens at the week rollover (A-03) beginning its Matchup's week, and closes at the following week rollover. As a result, a delayed Matchup does not affect its thread's window.

- **Q-06:** Should we consider making the matchup pages (barring thread participation) available to non-registered users?

#### Assumptions

- **A-01:** Only the NFL regular season is supported; postseason Matchups are excluded.

- **A-02:** The ESPN Public API remains available and its response format remains unchanged for the duration of the project.

- **A-03:** *(Proposed)* The current NFL week rolls over to the following week every Tuesday at 3:00 AM Eastern Time, such that the previous week's Matchups (Thursday through Monday) have concluded before the rollover.

- **A-04:** *(Proposed)* An NFL season is identified by the year in which it begins; dates in January and February belong to the prior year's season.

---

### (6) - Traceability

#### Functional Requirements

#### Non-functional Requirements

#### Boundary Statements
