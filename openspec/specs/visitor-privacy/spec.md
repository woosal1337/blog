# visitor-privacy Specification

## Purpose
Let readers open posts and play videos without a visit tracker.

## Requirements

### Requirement: Read pages without visitor tracking

The site MUST load no OpenAnalytics script and MUST send no click events to its collector.

#### Scenario: A reader opens a page

- **WHEN** a reader opens a post or a video page
- **THEN** the browser loads no tracker script
- **AND** links keep their targets without click tracking attributes
