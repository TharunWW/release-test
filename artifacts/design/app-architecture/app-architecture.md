# Application Architecture - Simple Gym Membership System

## Style
Single-process layered monolith: Web Layer -> Services -> Repository -> SQLite. Flask with server-rendered templates. No authentication (trusted network, per specs.md).

## Components
Web Layer, MemberService, PlanService, CheckInService, Repository, Validation, SQLite database (members, plans, checkins).

## Key methods
- Members: create, get, update, deactivate, list/search, assign_plan
- Plans: create, get, update, deactivate, list
- Check-ins: check_in, history_by_member, history_by_day

## Dependencies
Web -> Services -> Repository -> SQLite. CheckInService and MemberService both rely on plan data; no cycles.

## Requirement coverage
- FR-1 -> MemberService
- FR-2 -> PlanService, MemberService.assign_plan
- FR-3 -> CheckInService

Details: components.md, component-methods.md, services.md, component-dependency.md.
