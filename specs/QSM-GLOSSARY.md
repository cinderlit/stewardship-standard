# QSM Glossary
## Stewardship Stack Vocabulary Reference

**Version:** 1.0.0  
**Status:** Final Draft — Ready for Submission  
**Maintainer:** Caitlin · Excentropy  
**License:** CC BY 4.0  
**Published:** 2026-06-25  
**Dependent Specs:** QSM v1.2.0, THRIVE v1.1.0, TSS v1.2.0, QSM-ARCH v1.2.0, QSM-FAI v1.3.0

---

## Abstract

This document is the single source of truth for defined terms used across the stewardship stack. It is **not** a normative specification — it contains no conformance rules. When a term is defined here, all specs SHOULD be considered to inherit that definition rather than redefining it locally.

For normative requirements, see the relevant spec document cited in each entry.

---

## Terms (alphabetical)

**Adaptation** — The layer responsible for changing how a system operates based on accumulated experience. Distinct from Observation, which only senses. (QSM-ARCH)

**Context** — A bounded domain of stewardship — one of five stewarded types: SELF, HEARTH, ESTATE, CHARTER, CREST. A context has declared scope, stewards, and a needs framework. (QSM)

**Context type** — One of the five stewarded categories recognized by QSM: SELF, HEARTH, ESTATE, CHARTER, CREST — plus **QSM_META** (a singleton, non-steward context excluded from stewarded views per QSM-META-01). Public "five contexts" copy refers to the five stewarded types. (QSM)

**CHARTER** — an organization/entity/business governance context whose authority is held by a defined steward or named co-stewards with a stated tiebreak. (QSM)

**CREST** — a governance context with authority distributed across a board/collective/community; the distributed-authority variant of CHARTER (e.g. an HOA). (QSM)

**ESTATE** — stewardship of a property or physical asset kept up over time, from one house to a portfolio, held by identified stewards, containing no other contexts. HEARTH and ESTATE are sibling context types. It carries two optional links, neither of which is nesting: `stewardedBy`, who is accountable for the property (a SELF, HEARTH, CHARTER, or CREST), and `maintainerOf`, the Spaces it keeps up; `homeOf` is derived, not stored. Default needs framework: Building Performance, with WELL as an optional overlay. A business that owns property is a CHARTER; the property is the ESTATE. (QSM)

**HEARTH** — a lived-in household: one or more stewards sharing household systems and operations. Default needs framework: Max-Neef, at household scale. (QSM)

**SELF** — an individual's own stewardship context; steward is the person themselves. (QSM)

**Decision** — A recorded choice made within a context, with provenance, rationale, and lifecycle state. Decisions live in the Memory layer. (QSM-ARCH)

**Duties**: The five parts of a responsibility for a place catalogue sub-area: notice, plan, do, fund, and check. Each responsibility has exactly one owner, and each duty is allocated to one or more parties. (QSM)

**Engine** — A named functional capability within a layer. Engines are what layers do — a layer is defined by the set of engines it contains. (QSM-ARCH)

**Entity** — Any person, place, object, or system that a context has a stewardship relationship with. (QSM)

**Event** — A discrete occurrence captured by the Intake or Observation layers. Events are time-stamped, typed, and classified before being routed. (QSM-ARCH)

**Fundamental human need** — In Max-Neef's taxonomy: one of nine universal, non-hierarchical, simultaneously active needs. The nine needs are: Subsistence, Protection, Affection, Understanding, Participation, Idleness (rest, play, leisure), Creation, Identity, Freedom. Needs are constant; satisfiers vary. (THRIVE)

**Governance** — The layer that defines authority, policy, constraints, review cadence, and escalation paths. Governance SHOULD be grounded in Intent. (QSM-ARCH)

**homeOf**: A derived relation, never stored: a HEARTH is the occupant of a Space that an ESTATE is maintainer of, or of a child of one. (QSM)

**Intent** — The layer that declares what a context is for, what it values, and what orients its decisions. The first layer in the QSM operating model. (QSM-ARCH)

**Intake** — The layer that captures signals and objects arriving from the world and routes them into the system in a normalized, classified form. (QSM-ARCH)

**Layer** — One of eight structural domains of responsibility in a QSM implementation. Layers partition the operating model into bounded concerns with defined inputs, outputs, and boundaries. (QSM-ARCH)

**Lifecycle state** — The current status of any QSM object: draft, active, suspended, or retired. A cross-cutting plane property required on all objects. (QSM-ARCH)

**Load** — A demand placed on an entity's capacity — a resource draw that reduces available capacity for other demands. (THRIVE)

**maintainerOf**: The link from a HEARTH or ESTATE to a Space it keeps up. Records the title holder: a specific context or `external`. (QSM)

**Memory** — The layer that holds what the system knows: models, decisions, documentation, and reference truth. The authoritative record for persistent, intentional knowledge. Ephemeral operational state and derived caches do not belong here. (QSM-ARCH)

**Model** — A structured representation of knowledge in the Memory layer — a pattern, schema, or framework used to interpret current state. (QSM-ARCH)

**Need** — <!-- REVIEW: inconsistent usage across QSM and THRIVE --> In QSM: a declared deficit or requirement within a context (TSS §5.4). In Max-Neef's framework as used in THRIVE: one of nine universal fundamental needs that are simultaneous and non-hierarchical. Needs are distinct from satisfiers. (QSM, THRIVE)

**NeedsDimension** — The abstract superclass in the QSM ontology for all needs framework vocabularies. Subclasses include MaxNeefNeed and MaslowTier. (qsm-ontology-v3)

**occupantOf**: The link from a HEARTH to the Space it lives in. Records tenure: owned, rented, or other. One occupying HEARTH per Space at a time. (QSM)

**Observation** — The layer that senses what is happening and what happened. Produces verified states, audit trails, and anomaly flags. Distinct from Adaptation. (QSM-ARCH)

**Place catalogue**: The one set of management categories shared by HEARTH and ESTATE. Each sub-area is tagged occupant or maintainer, and each side of a category has its own competence threshold. (QSM)

**Practice** — The layer that carries out the sustained work of stewardship — routines, tasks, and interventions that keep the context functioning. Formerly called Execution. (QSM-ARCH)

**Record** — A persisted, time-stamped entry in the Memory layer. Records are the output of documentation and decision-capture processes. (QSM-ARCH)

**Role** — A named function or responsibility assigned to an entity within a context. Roles are declared in the Intent layer. (QSM)

**Satisfier** — A practice, resource, relationship, or structure that addresses a fundamental need. Satisfiers vary across persons and contexts; needs do not. In QSM: management categories are satisfiers. (THRIVE)

**Signal** — The layer that surfaces current state and routes attention to what matters. Signal is always derivative of Memory and Observation — it is never the authoritative record. (QSM-ARCH)

**Space**: A place that contexts steward: a parcel, building, unit, or room. A Space is a thing, not a context type, and can carry an objectives record (requirements, design intent, target condition) owned by its maintainer. (QSM)

**State** — The current condition of an object, context, or system as observed or recorded at a point in time. State lives in Observation; if deliberately recorded, it is promoted to Memory. (QSM-ARCH)

**Steward** — The person or role responsible for a context or object. Declared via `steward_ref`. (QSM)

**Stewardship** — The active, responsible care for something of value — a person, place, system, relationship, or community — over time. The organizing concept of QSM. (QSM)

**World domain** — One of three arenas of self-stewardship in the SELF context: Physical, Digital, Metaphysical. (THRIVE)

---

*QSM Glossary — maintained by Caitlin · Excentropy*
