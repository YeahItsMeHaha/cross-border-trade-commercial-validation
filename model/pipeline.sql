CREATE TABLE buyers (
    buyer_id TEXT PRIMARY KEY, company TEXT NOT NULL, segment TEXT NOT NULL,
    served_area TEXT, source_url TEXT NOT NULL, observed TEXT, priority TEXT,
    next_question TEXT, checked_on TEXT
);
CREATE TABLE suppliers (
    supplier_id TEXT PRIMARY KEY, company TEXT NOT NULL, evidence_type TEXT NOT NULL,
    source_url TEXT NOT NULL, observed TEXT, priority TEXT, next_question TEXT,
    checked_on TEXT
);
CREATE TABLE buyer_events (
    event_id TEXT PRIMARY KEY, buyer_id TEXT NOT NULL REFERENCES buyers,
    event_type TEXT NOT NULL CHECK (event_type IN (
        'OUTREACH_SENT','REPLY_RECEIVED','INTERVIEW_BOOKED','INTERVIEW_COMPLETE',
        'CONCEPT_REVIEWED','SAMPLE_REQUESTED','WRITTEN_PILOT_INTEREST',
        'PILOT_ORDERED','REORDER_OBSERVED','DECLINED'
    )), event_date TEXT NOT NULL, evidence_ref TEXT NOT NULL CHECK (length(trim(evidence_ref)) > 0),
    qualified INTEGER CHECK (qualified IN (0,1)), offer_units INTEGER CHECK (offer_units > 0),
    offer_price_usd REAL CHECK (offer_price_usd > 0)
);
CREATE TABLE quotes (
    quote_id TEXT PRIMARY KEY, supplier_id TEXT NOT NULL REFERENCES suppliers,
    status TEXT NOT NULL CHECK (status IN ('received','withdrawn','incomplete')),
    received_date TEXT, expires_date TEXT, units INTEGER CHECK (units > 0),
    moq INTEGER CHECK (moq > 0), unit_price REAL CHECK (unit_price > 0),
    currency TEXT, incoterm TEXT, named_place TEXT, lead_days INTEGER CHECK (lead_days >= 0),
    payment_terms TEXT, spec_match INTEGER CHECK (spec_match IN (0,1)), evidence_ref TEXT,
    supersedes_quote_id TEXT REFERENCES quotes
);
CREATE TABLE supplier_reviews (
    supplier_id TEXT REFERENCES suppliers, review_date TEXT NOT NULL,
    evidence_ref TEXT NOT NULL CHECK (length(trim(evidence_ref)) > 0),
    identity INTEGER CHECK (identity IN (0,1)), origin INTEGER CHECK (origin IN (0,1)),
    sample INTEGER CHECK (sample IN (0,1)), broker INTEGER CHECK (broker IN (0,1)),
    qa INTEGER CHECK (qa BETWEEN 0 AND 5), tco INTEGER CHECK (tco BETWEEN 0 AND 5),
    lead INTEGER CHECK (lead BETWEEN 0 AND 5), moq INTEGER CHECK (moq BETWEEN 0 AND 5),
    docs INTEGER CHECK (docs BETWEEN 0 AND 5), PRIMARY KEY (supplier_id, review_date)
);

CREATE VIEW buyer_progress AS
WITH first_outreach AS (
    SELECT buyer_id, MIN(event_date) AS cohort_date FROM buyer_events
    WHERE event_type='OUTREACH_SENT' GROUP BY buyer_id
), interview AS (
    SELECT e.buyer_id, MIN(e.event_date) AS interview_date
    FROM buyer_events e JOIN first_outreach f USING (buyer_id)
    WHERE e.event_type='INTERVIEW_COMPLETE' AND e.qualified=1 AND e.event_date>=f.cohort_date
    GROUP BY e.buyer_id
), concept AS (
    SELECT e.buyer_id, MIN(e.event_date) AS concept_date
    FROM buyer_events e JOIN interview i USING (buyer_id)
    WHERE e.event_type='CONCEPT_REVIEWED' AND e.event_date>=i.interview_date
    GROUP BY e.buyer_id
)
SELECT b.buyer_id, b.segment, f.cohort_date, i.interview_date, c.concept_date,
       EXISTS (SELECT 1 FROM buyer_events e WHERE e.buyer_id=b.buyer_id
               AND e.event_type='REPLY_RECEIVED' AND e.event_date>=f.cohort_date) AS replied,
       EXISTS (SELECT 1 FROM buyer_events e WHERE e.buyer_id=b.buyer_id
               AND e.event_type='SAMPLE_REQUESTED' AND e.event_date>=c.concept_date) AS sample_requested,
       EXISTS (SELECT 1 FROM buyer_events e WHERE e.buyer_id=b.buyer_id
               AND e.event_type='WRITTEN_PILOT_INTEREST' AND e.qualified=1
               AND e.offer_units>0 AND e.offer_price_usd>0 AND e.event_date>=c.concept_date) AS written_interest
FROM buyers b LEFT JOIN first_outreach f USING (buyer_id)
LEFT JOIN interview i USING (buyer_id) LEFT JOIN concept c USING (buyer_id);

CREATE VIEW comparable_quotes AS
SELECT q.* FROM quotes q
WHERE q.status='received' AND q.spec_match=1 AND q.units>=q.moq
  AND q.unit_price>0 AND q.lead_days IS NOT NULL
  AND length(trim(q.currency))=3
  AND length(trim(q.incoterm))>0 AND length(trim(q.named_place))>0
  AND length(trim(q.payment_terms))>0 AND length(trim(q.evidence_ref))>0
  AND q.expires_date>=q.received_date
  AND NOT EXISTS (SELECT 1 FROM quotes later WHERE later.supersedes_quote_id=q.quote_id);

CREATE VIEW scorecard AS
WITH latest AS (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY supplier_id ORDER BY review_date DESC) AS rn
    FROM supplier_reviews
), points AS (
    SELECT supplier_id, review_date,
           qa*6+tco*5+lead*4+moq*3+docs*2 AS score,
           identity=1 AND origin=1 AND sample=1 AND broker=1 AS gates,
           MIN(qa,tco,lead,moq,docs) AS lowest
    FROM latest WHERE rn=1
)
SELECT supplier_id, review_date, score,
       CASE WHEN gates IS NOT 1 OR lowest IS NULL THEN 'HOLD'
            WHEN lowest=0 OR score<75 THEN 'REVIEW' ELSE 'SHORTLIST' END AS decision
FROM points;
