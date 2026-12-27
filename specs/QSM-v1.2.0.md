# QSM v1.2.0
## Quantified Stewardship Model
### Domain-Agnostic Ontology and Methodology for Legible Stewardship

**Version:** 1.2.0
**Status:** Final Draft — Ready for Submission
**Author:** Caitlin Stokes
**Affiliation:** Cinderlit (cinderlit.com) · The Stewardship Standard (stewardshipstandard.org)
**License:** CC BY 4.0 (specification) · Apache 2.0 (reference schemas)
**DOI:** [10.5281/zenodo.20436569](https://doi.org/10.5281/zenodo.20436569)
**Published:** 2026-05-28
**Amended:** 2026-12-27 (v1.2.0, see `CHANGELOG.md`)
**Related Specs:** TSS v1.2.0, THRIVE v1.1.0, QSM-FAI v1.3.0

---

## Abstract

The Quantified Stewardship Model (QSM) is a domain-agnostic, human-centered ontology and
methodology for representing people, places, systems, responsibilities, needs, values, and
relationships in a way that makes stewardship legible, measurable, and improvable. QSM is
intended to support both human and agentic decision-making by providing a structured model
for context, role, dependency, risk, and action.

QSM is designed to be adaptable across self, household, estate, organizational, and public
contexts. It does not prescribe a single use case; instead, it provides a common semantic
substrate on top of which context-specific hardened implementations may be built. HEARTH is
the first hardened context within this family, and QSM-FAI defines the fiduciary agent
interface for acting within a QSM context.

---

## Status of This Document

This document is a living technical specification within The Stewardship Standard
stack. It is an openly accessible reference for implementers and practitioners and
may evolve over time through public feedback and practical experience. Changes are
recorded in the public change history (`CHANGELOG.md`) and tracked through public
issues in the canonical repository; the latest editor's draft there is authoritative.

**v1.1.0 amendment note:** this revision adds the `QSM_META` context type, formalizes the
context template/instance pattern (§6.2), and names the needs-framework selection mechanism
(§4.2.1) that v1.0.1 left implicit. All changes are additive; no v1.0.1 requirement was removed
or tightened, and v1.0.1 conformance claims remain valid under v1.1.0. See `CHANGELOG.md` [1.1.0]
for the full amendment record and implementation evidence.

**v1.2.0 amendment note:** new against v1.1.0:

- §6.3 (Places and Spaces), with two new rules, QSM-SPC-01 and QSM-SPC-02.
- Recommended framework defaults (§4.2.1 and Appendix G): HEARTH is Max-Neef; ESTATE is the
  Building Performance Hierarchy, with WELL as an optional overlay.
- The §6.1 ESTATE links are rewritten: `maintainerOf` is added, and `homeOf` is derived rather
  than stored.
- `stewardedBy` may name a CREST.
- A duty-allocation model for place responsibilities (§6.3).

Existing v1.1.0 conformance claims remain valid. An implementation claiming v1.2.0 also follows
QSM-SPC-02, and QSM-SPC-01 if it models places. See `CHANGELOG.md` for the full amendment record.

## Use of AI-Assisted Tools in the Development of This Specification

This specification was conceived, directed, and is maintained by its named human
author, who defined the problem space, the core constructs, the domain ontology, and
the design intent, and who retains full responsibility and accountability for all
content — both normative and non-normative.

AI-assisted tools (large language models) were used substantially, and under direct
human supervision, throughout development: to draft and structure specification text
(including normative requirements and reference schemas), to explore alternative
framings, to refine terminology, and to check internal consistency. The author
reviewed, corrected, validated, or rejected all AI-generated material. AI tools were
not treated as authors and do not bear responsibility for the work; they were not
relied upon as sources of empirical or factual claims; and any citations were
verified by the author rather than accepted as generated.

The conceptual framework, its claims of novelty, and its design decisions are the
author's own and can be articulated and defended independently of the tools used to
express them.

## Openness and Governance

This specification is published as an open standard: it is publicly accessible, may be
implemented by anyone without discrimination or royalty, and is intended to support
interoperability across tools and contexts.

- **License.** Specification text is licensed under the Creative Commons Attribution
  4.0 International License (CC BY 4.0); reference schemas are licensed under the
  Apache License 2.0. Attribution is required; both commercial and non-commercial
  reuse are permitted. See `LICENSE-SPEC` and `LICENSE-SCHEMAS`.
- **Governance.** The standard is maintained by Cinderlit, with
  Excentropy as official implementation partner. Proposed changes are raised and
  reviewed publicly via the issue tracker at
  `github.com/cinderlit/stewardship-standard`, documented in the change history, and
  ratified by maintainer review on a quarterly cycle. Substantive amendments are
  accompanied by example data and at least one use case. See `GOVERNANCE.md` and
  `CONTRIBUTING.md` for the full process.

---

## 1. Purpose

QSM exists to answer three questions:

1. What exists in the stewardship domain?
2. What does it need, value, and depend on?
3. What responsibilities, risks, and actions follow from that understanding?

The model is meant to make invisible labor, dependency chains, and care obligations visible
without collapsing them into simplistic task lists.

---

## 2. Scope

QSM applies to any bounded stewardship domain where a steward, or a set of stewards, must
maintain awareness of entities, needs, constraints, and responsibilities over time. This
includes, but is not limited to:

- Self and personal executive function.
- Household and caregiving coordination.
- Property, home, and estate stewardship.
- Organizational and team governance.
- Public or civic coordination contexts.

QSM does not define implementation technology. It is compatible with graph databases,
spreadsheets, JSON schemas, knowledge graphs, agent systems, or manual workflows.

---

## 3. Core Principles

### 3.1 Human-centered stewardship

The model is built around care, responsibility, and clarity rather than extraction, opacity,
or short-term optimization.

### 3.2 Context first

A model is only meaningful when bounded. QSM requires explicit context declaration before any
meaningful interpretation or action.

### 3.3 Visibility of dependency

The model should surface hidden dependencies, failure points, and maintenance obligations.

### 3.4 Measurability without reduction

QSM permits scoring, dashboards, and metrics, but these must preserve the underlying meaning
of the domain and not erase qualitative judgment.

### 3.5 Stewardship over ownership

QSM treats responsibility as active, relational, and ongoing rather than purely possessive.

---

## 4. Structural Domains

QSM is composed of three core domains, the three QSM domains (distinct from THRIVE's world domains). These domains are not layers: "layer" refers only to the
eight operating layers (L1 to L8) defined in QSM-ARCH.

### 4.1 Ontology domain

The ontology domain defines the entities, roles, relationships, and context boundaries in a
stewardship domain.

Typical ontology elements include:
- People and agents.
- Places and assets.
- Systems and subsystems.
- Roles and responsibilities.
- Relationships and dependencies.
- Constraints and permissions.

### 4.2 Needs and values domain

The needs and values domain defines what matters to the people and systems in the context.
This includes:
- Needs.
- Values.
- Risks.
- Priorities.
- Service levels.
- Urgency and tolerance thresholds.

QSM implementations MUST declare which needs framework they are using for each context type. The needs framework is not universal across context types — different contexts use different frameworks as appropriate to the entity being stewarded. QSM implementations using the SELF context SHOULD use Max-Neef's taxonomy of fundamental human needs as the default framework.

#### 4.2.1 Needs Frameworks (informative)

QSM does not itself define a needs-tiering theory, but conformant implementations consistently
need one to turn raw needs and values into prioritized, comparable scores. Implementation
experience (see `CHANGELOG.md`) shows a small set of named frameworks recurring across context
types:

| Context type | Commonly used framework | Why |
|---|---|---|
| SELF | Max-Neef fundamental human needs | Nine simultaneous, non-hierarchical needs; satisfiers vary by person and context |
| HEARTH | Max-Neef fundamental human needs, at household scale | The same nine needs applied to the household as a group; Max-Neef's Human Scale Development was written for groups and communities |
| ESTATE | Building Performance Hierarchy, with WELL as an optional overlay | Five levels: physical integrity, safety and reliability, functional integration, comfort and aesthetics, responsiveness and adaptation |
| CHARTER (business/organizational) | ERG (Existence–Relatedness–Growth) or Pink's autonomy/mastery/purpose | Suited to organizational and ownership-relationship motivation structures |
| CREST | Context-specific; no single default | Communities vary too much for one default framework |

The HEARTH and ESTATE rows are recommended defaults, not implementation evidence.

A QSM implementation SHOULD:

- **QSM-NF-01:** Declare which needs framework (if any) is the default for each Context type it
  supports.
- **QSM-NF-02:** Allow an individual Entity, Need, or Value to override its Context's default
  framework when the entity's nature warrants a different tiering (e.g., an ownership
  relationship scored on Pink within an otherwise ERG-scored CHARTER context).
- **QSM-NF-03:** Document the formula used to turn framework tiers into a score. A common,
  reference-only formula observed in practice is:

  ```
  score(entity)  = Σ attended_weight / Σ all_weight
  weight(indicator) = tier_weight[framework][indicator.tier]
                       × stage_factor[framework][context.stage][indicator.tier]
  ```

  where `stage` is an optional developmental or lifecycle modifier on the owning Context (for
  example, an early-stage business may weight Existence-tier needs more heavily than a mature
  one). This formula is illustrative, not normative — QSM-NF-03 only requires that *some*
  documented, reproducible formula exist, not this specific one.

This subsection is informative rather than normative: it names a real, recurring pattern so
implementers are not left to invent framework selection independently, without requiring any
specific framework or formula for conformance.

### 4.3 Relationship and action domain

The relationship domain describes how entities depend on one another and what actions arise
from those dependencies. It supports:
- Delegation.
- Coordination.
- Maintenance.
- Escalation.
- Handoffs.
- Accountability.

---

## 5. Core Concepts

| Concept | Definition |
|---|---|
| **Context** | A bounded stewardship domain with explicit scope and participants |
| **Entity** | Any person, place, system, asset, obligation, or meaningful object in scope |
| **Role** | A function or responsibility held by an entity or person |
| **Need** | A condition required for stability, flourishing, or safe operation |
| **Value** | A preference or principle used to prioritize actions |
| **Risk** | A condition that may degrade outcomes or create harm |
| **Dependency** | A relationship in which one entity relies on another |
| **Action** | A proposed or executed change in state, schedule, or relationship |
| **Steward** | The person or entity responsible for overseeing the context |

---

## 6. Context Declaration

A QSM implementation MUST declare its context before it may be considered valid.
A context declaration SHOULD include:

- A unique context identifier.
- A human-readable context name.
- The steward or stewards responsible.
- The scope boundary.
- The date of declaration.
- Any linked contexts or exclusions.

A declaration that lacks boundary definition is incomplete and SHOULD be treated as draft.

### 6.1 Example Context Types

Contexts never nest. A HEARTH can hold several SELFs as members, and an ESTATE can be connected to
the HEARTH that lives there through a Space the HEARTH occupies and the ESTATE maintains (§6.3), but
no context sits inside another.

- **SELF** — personal well-being, executive function, habits, and life maintenance.
- **HEARTH** — home and household stewardship.
- **ESTATE** — stewardship of a property or physical asset kept up over time, from one house to a portfolio. Continuously active and structural (maintenance, systems, compliance, financial performance). Held by one or more identified stewards (an owner or co-owners); **does not contain other contexts**. HEARTH and ESTATE are sibling context types: HEARTH is the life lived in a home, ESTATE is the property itself, and either can exist without the other. It carries two optional links, neither of which is nesting: `stewardedBy`, who is accountable for the property (a SELF, HEARTH, CHARTER, or CREST), and `maintainerOf`, the Spaces it keeps up (§6.3). A HEARTH records where it lives with `occupantOf`. `homeOf` (the HEARTH that lives at an ESTATE's property) is derived from those links and is not stored. A home you own and live in needs no ESTATE: your HEARTH is both the occupant and the maintainer of the Space. A rental you own can be an ESTATE that is the maintainer of the Space, with `stewardedBy` pointing at the owning context. A business that owns property is a CHARTER; the property is the ESTATE.
- **CHARTER** — organizational governance or leadership context, authority held by a defined steward or named co-stewards with a stated tiebreak.
- **CREST** — a governance context whose authority is **distributed** across a board, collective, or community rather than held by a single steward (e.g. an HOA board, a civic organization). CREST is the distributed-authority variant of CHARTER. CREST is distinguished from ESTATE by the **nature of the entity**: CREST governs a *collective/community*, ESTATE stewards an *asset*. (Scale and cyclicality are not the discriminator.) CHARTER co-stewards share one decision line and a stated tiebreak; CREST has no single tiebreak, and authority stays with its members or board.
- **QSM_META** *(added v1.1.0)* — a singleton, non-steward-owned context representing the
  governance/ontology domain itself (rules, templates, cross-context policy) rather than a
  stewarded entity. A QSM_META context MUST NOT be duplicated via the template mechanism in
  §6.2 and MUST NOT be assigned a `stewards` value, since it does not represent a stewarded
  domain — see `QSM-NF`-adjacent rule **QSM-META-01** below.
  - **QSM-META-01:** An implementation supporting QSM_META MUST treat it as singleton (at most
    one QSM_META context per implementation instance) and MUST exclude it from any view, report,
    or scoring pass intended to represent stewarded entities (e.g., a fairness dashboard or a
    health-score ranking).

### 6.2 Context Templates and Instances (added v1.1.0)

QSM describes itself as a fractal ontology — the same model applies at every scale, from an
individual to a household to a business to a portfolio of estates. In practice, this fractal
property is realized through a **template/instance pattern**: a context type's default domain
map is captured once, as a template, and reused across many concrete, steward-owned instances.

- **Template.** A Context row with `is_template: true`. A template MUST NOT have an assigned
  steward and MUST NOT itself be treated as an active stewardship domain — it exists only to be
  duplicated. A template SHOULD hold a generic default domain map appropriate to its context
  type (for example, a default CHARTER template might pre-populate "Product/Service Delivery,"
  "Client/Stakeholder Success," "Operations," and "Revenue" as starting domains).
- **Instance.** A Context row with `is_template: false` and `template_id` referencing the
  template it was duplicated from. An instance MUST have a declared steward (per §6, TSS-CTX-03)
  and is otherwise a normal, conformant Context.

Conformance rules:

- **QSM-TPL-01:** A template Context MUST NOT be assigned a steward.
- **QSM-TPL-02:** An instance Context's `template_id`, if present, MUST reference a Context with
  `is_template: true` of the same context type.
- **QSM-TPL-03:** "Duplicating a template" MUST, at minimum, copy the template's domain map into
  the new instance at creation time. Implementations MAY also copy default responsibilities,
  systems, or scenario patterns.
- **QSM-TPL-04:** The template/instance relationship is informative metadata, not a permission
  boundary — it MUST NOT be used as a substitute for the delegation and scope rules defined in
  QSM-FAI.

This pattern is optional (templates are not required for conformance at any level) but
RECOMMENDED for any implementation expecting to host more than one instance of the same context
type (e.g., more than one CHARTER-type business, or more than one CREST-type seasonal context).

### 6.3 Places and Spaces

Places are **Spaces**. A Space is a thing that contexts steward, not a context type. The rules in
this subsection apply only to implementations that model places, except QSM-SPC-02, which applies to
all implementations (one that does not model places simply does not record `homeOf`).

**Spaces.** A Space has one of four kinds: `parcel`, `building`, `unit`, or `room`. Spaces compose
through a parent Space, with land as a top-level parcel. Land systems (for example a well, septic,
irrigation, or drainage) are housed in the parcel; trees, fencing, and paths are assets it contains.
A context models only what it stewards: a household renting one unit has no need to model the parcel.

**Objectives record.** Each Space can carry an objectives record with three parts: requirements (what
the place is for), design intent (how it is meant to deliver that), and target condition. The context
that is maintainer of the Space owns and revises the record, and the record rolls up into that
context's L1 Intent. When the maintainer is outside the system (for example a renter's landlord), the
occupant may keep its own preferences note, which can inform the record; the objectives record itself
belongs to the maintainer.

**Links.** Two links connect contexts to Spaces:

| Link | From | Attribute |
|---|---|---|
| `occupantOf` | HEARTH | `tenure`: `owned`, `rented`, or `other` |
| `maintainerOf` | HEARTH or ESTATE | `title_holder`: a specific context (SELF, HEARTH, CHARTER, or CREST) or `external` |

An ESTATE is the maintainer of its Spaces directly, not through a CHARTER. `homeOf` is derived: it
holds when a HEARTH is the occupant of a Space that an ESTATE is maintainer of, or of a child of one.

- **QSM-SPC-01:** A Space MUST NOT have more than one occupying HEARTH at a time (a duplex is two
  unit Spaces).
- **QSM-SPC-02:** Implementations MUST NOT store `homeOf` as a separate link.

**Place catalogue.** HEARTH and ESTATE share one catalogue of management categories. Each sub-area in
a category is tagged `occupant` or `maintainer`. A context picks up occupant sub-areas through
`occupantOf` and maintainer sub-areas through `maintainerOf`. Occupant sub-areas are mapped to
Max-Neef needs and maintainer sub-areas to Building Performance levels. Each side that has sub-areas
has its own competence threshold. The catalogue itself (categories, each sub-area's side, and the
thresholds) is published in the QSM ontology's place catalogue (`ontology/qsm-ontology-v4.ttl`).

**Allocation.** Duties apply to any responsibility; the place catalogue sub-areas are the default set
of responsibilities, not the only ones. Each responsibility has exactly one owner and five duties:
**notice**, **plan**, **do**, **fund**, and **check**. Each duty is allocated to one or more parties, such as
household members, a landlord, a homeowners' association (a CREST), a contractor, or an ESTATE. A side's
threshold is met when every duty of every sub-area on that side is allocated and fulfilled. Duties are
an allocation framework over a Responsibility; where a duty is held by a Steward or Delegate, a TSS
Assignment (TSS §5.12) records it against that Responsibility (TSS-ASN-02). Defaults:

- On occupant sub-areas, the owner and all five duties default to the occupying HEARTH.
- On maintainer sub-areas, they default to the maintainer of the Space.
- A HEARTH that is the occupant of a Space but not its maintainer also holds the notice and check
  duties on maintainer sub-areas by default.
- Care of a child, pet or adult who needs care always names a person as owner, never only the
  HEARTH. This overrides the occupant default above.

---

## 7. Data Model

The QSM data model SHOULD be representable in machine-readable form.
At minimum, a conformant implementation SHOULD support these object classes:

- Context.
- Entity.
- Need.
- Value.
- Role.
- Relationship.
- Risk.
- Action.
- StewardshipRecord.
- ScenarioPattern.

### 7.1 Minimal JSON Shape

```json
{
  "context": {
    "id": "ctx-001",
    "name": "HEARTH",
    "type": "HEARTH",
    "stewards": ["person-001"],
    "scope": "Primary residence and associated household systems"
  },
  "entities": [],
  "needs": [],
  "values": [],
  "roles": [],
  "relationships": [],
  "risks": [],
  "actions": [],
  "records": []
}
```

This shape is intentionally minimal and MAY be extended.

---

## 8. Scenario Patterns

QSM supports recurring scenario templates so the same context can be interpreted consistently.

### 8.1 Example patterns

- **Wildfire response** — evacuation, defensible space, air quality, insurance, communications.
- **Storm/outage** — power loss, heating, backup systems, food, water, contingencies.
- **Caregiving week** — time allocation, support coverage, medication, appointments, respite.
- **Executive-function fairness** — equitable load distribution, reminders, friction reduction.

### 8.2 Pattern rules

Scenario patterns SHOULD:
- Reuse core entities where possible.
- Identify common risks and dependencies.
- Encode default priorities.
- Make deviations from the pattern explicit.

---

## 9. Views and Outputs

QSM implementations MAY produce multiple views of the same graph.
Common views include:

- **Role and needs graph** — shows who depends on what.
- **Scenario timeline** — shows actions, risks, and deadlines over time.
- **Fairness dashboard** — shows distribution of load, unmet needs, and support gaps.
- **Health or readiness view** — shows system condition and risk posture.

Views are derivative artifacts. The graph or source model remains the authoritative record.

---

## 10. Conformance

A QSM implementation MAY claim conformance if it satisfies the following:

- **QSM-01:** It declares a bounded context.
- **QSM-02:** It represents entities, roles, needs, and relationships explicitly.
- **QSM-03:** It includes at least one mechanism for recording risk and action.
- **QSM-04:** It preserves stewardship context across outputs.
- **QSM-05:** It avoids redefining context-specific meanings without explicit declaration.

### 10.1 Conformance levels

| Level | Label | Description |
|---|---|---|
| **C0** | Informational | Describes context informally |
| **C1** | Structured | Uses a defined data model |
| **C2** | Operational | Supports actions, records, and scenario views |
| **C3** | Hardened | Fully supports repeated use in a declared context with auditability |

---

## 11. Relationship to Related Documents

| Document | Role |
|---|---|
| **QSM v1.2.0** | Core ontology and methodology |
| **TSS v1.2.0** | The broader stewardship standard and normative implementation layer |
| **THRIVE v1.1.0** | The SELF wellness framework |
| **QSM-FAI v1.3.0** | Fiduciary AI interface for acting within QSM contexts |

---

## Appendix A: Recommended Implementation Sequence

1. Declare the context.
2. List the entities.
3. Define needs, values, and risks.
4. Map roles and dependencies.
5. Add scenario patterns.
6. Produce views.
7. Record actions and outcomes over time.

---

## Appendix B: Minimal Example Use

A household context may begin with a single graph containing occupants, appliances, maintenance obligations, and recurring scenarios such as travel, storm outages, or caregiving weeks. The model then expands by adding priorities, thresholds, and recorded actions over time.

*QSM v1.2.0 — Quantified Stewardship Model*
*© 2026 Caitlin Stokes / Cinderlit — CC BY 4.0*
*First published: 2026-05-28 · Amended: 2026-06-22*


## Appendix C: Formal Schema Appendix

This appendix defines the recommended canonical schema set for QSM implementations.
A conformant implementation SHOULD expose these objects in a machine-readable format.

### C.1 Canonical object set

| Object | Purpose | Required Fields | Optional Fields (v1.2.0) |
|---|---|---|---|
| Context | Bounded stewardship scope | id, name, type, stewards, scope | is_template, template_id, needs_framework, stewardship_phase (see TSS §6.2) |
| Entity | Any represented person, place, system, or obligation | id, type, label, status | |
| Need | Required condition for stability or flourishing | id, label, priority, target | |
| Value | Priority or principle used in decision-making | id, label, weight | |
| Role | Function or responsibility in context | id, label, holder, scope | |
| Relationship | Explicit link between objects | id, from, to, type | |
| Risk | Potential harm or failure mode | id, label, severity, likelihood | |
| Action | Proposed or executed change | id, type, actor, target, timestamp | |
| StewardshipRecord | Append-only event log entry | id, event_type, timestamp, source | |
| ScenarioPattern | Reusable contextual pattern | id, label, triggers, defaults | |

A template Context (§6.2) is exempt from requiring a populated `stewards` field; see QSM-TPL-01.

### C.2 Minimal canonical JSON shape

```json
{
  "context": {
    "id": "ctx-001",
    "name": "HEARTH",
    "type": "HEARTH",
    "scope": "Primary residence and household systems",
    "stewards": ["person-001"]
  },
  "entities": [],
  "needs": [],
  "values": [],
  "roles": [],
  "relationships": [],
  "risks": [],
  "actions": [],
  "records": [],
  "patterns": []
}
```

### C.3 Schema rules

- C-SCHEMA-01: A conformant implementation SHOULD validate object presence and identifier uniqueness.
- C-SCHEMA-02: A conformant implementation SHOULD preserve provenance for all derived views.
- C-SCHEMA-03: A conformant implementation SHOULD represent relationships explicitly rather than inferring them from free text.
- C-SCHEMA-04: A conformant implementation SHOULD expose exportable JSON as the canonical interchange format.

## Appendix D: Normative Crosswalk

This appendix clarifies how QSM relates to the broader standard stack.

| Layer | Role in the stack | Normative dependency |
|---|---|---|
| QSM v1.2.0 | Ontology and methodology | Base layer |
| THRIVE v1.1.0 | Self and wellness context | Supplies the human-centered context for self stewardship |
| TSS v1.2.0 | Stewardship standard | Governs conformance, records, and interoperable structure |
| QSM-FAI v1.3.0 | Fiduciary AI interface | Constrains agent behavior within QSM contexts |

QSM implementations MAY reference THRIVE-specific need sets when the declared context is SELF.
QSM implementations MUST defer to TSS for conformance language and audit requirements.
QSM-FAI implementations MUST treat QSM as the source of context semantics.

## Appendix E: Normative Language Clarification

Within this specification, the following terms are normative:

- MUST: an absolute requirement for conformance.
- SHOULD: a recommended practice that may be deviated from only with explicit justification.
- MAY: an optional capability.
- MUST NOT: an absolute prohibition.

Where this document uses these terms, the intended force is normative, not advisory.

## Appendix F: Conformance Statement Template

> This implementation conforms to QSM v1.2.0 at level C2 for the HEARTH context. It represents contexts, entities, needs, values, roles, relationships, risks, actions, and records using an explicit machine-readable schema. It preserves context boundaries and produces auditable outputs.

## Appendix G: Needs Frameworks per Context

QSM implementations declare a needs framework per context type. The following table lists recommended frameworks:

| Context | Recommended needs framework | Notes |
|---|---|---|
| SELF | Max-Neef Fundamental Human Needs | Non-hierarchical; 9 simultaneous needs |
| HEARTH | Max-Neef Fundamental Human Needs (household scale) | Non-hierarchical; 9 simultaneous needs |
| ESTATE | Building Performance Hierarchy | Systems-based; 5 levels; WELL is an optional overlay |
| CHARTER | Alderfer ERG Theory | 3 levels; allows simultaneous activation |
| CREST | To be determined per implementation | No universal default |
