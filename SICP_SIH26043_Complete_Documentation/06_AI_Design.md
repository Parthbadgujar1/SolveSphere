# 06 — AI Design

## Principle

AI is a decision-support layer, not the government authority.

## AI functions

### 1. Classification
Input:
- title
- description
- evidence text/metadata

Output:
- primary domain
- secondary domain
- confidence
- keywords
- summary

Suggested taxonomy:
- education
- healthcare
- agriculture
- water
- sanitation
- environment
- energy
- urban infrastructure
- accessibility
- public administration
- rural livelihoods
- other

### 2. Priority recommendation

Do not let LLM invent official priority. Produce a recommendation from explicit factors:
- public safety
- affected population
- severity
- urgency
- recurrence
- infrastructure criticality
- vulnerability

Example:
`priority_score = weighted(rule factors) + bounded AI signal`

Government approves final priority.

### 3. Deduplication

Use:
- embedding similarity
- same/near district
- normalized issue type
- temporal clues
- named assets/landmarks

Do not merge on text similarity alone.

Suggested first-pass:
- cosine similarity >= 0.88: strong candidate
- 0.78–0.88: review
- < 0.78: generally distinct

Thresholds must be calibrated on real evaluation data.

### 4. University matching

Score:
- domain similarity
- department expertise
- faculty expertise
- facilities
- research area
- location/logistics
- active capacity

Then apply hard filters:
- capability present
- institution verified
- institution accepting new projects

### 5. Quality / abuse detection

Use deterministic checks first:
- spam rate limits
- profanity/abuse patterns
- duplicate upload hashes
- malformed media

Use AI only as an assistive signal.

## API key strategy

For hackathon:
- hosted LLM API is acceptable
- keep key backend-only
- use synthetic/anonymized demo data

For production:
- review vendor privacy/data-use terms
- consider local/private model inference for sensitive workloads
- apply data minimization and retention policies

## Human-in-the-loop

Required review points:
- challenge verification
- official priority
- final university routing when consequential
- solution acceptance/deployment

## AI observability

Every AI result stores:
- model name
- provider
- model version
- prompt version
- timestamp
- latency
- token/cost estimate
- confidence
- input hash
- reviewer correction

Never store unnecessary raw personal data in AI traces.

## AI evaluation targets

Classification:
- accuracy/F1
- class balance

Deduplication:
- precision
- recall
- F1

Matching:
- top-1 and top-3 relevance
- reviewer acceptance rate

Operational:
- p95 latency
- failure rate
- cost per 1,000 analyses
