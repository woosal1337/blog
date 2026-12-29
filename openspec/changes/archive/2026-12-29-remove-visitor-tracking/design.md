# Design

## Context

The shared layout loads one script. The links and the video player supply the event names.

## Goals / Non-Goals

Remove the script and each event call. Keep the same links and player controls.

## Decisions

Remove the helper and its callers. The site has no use for a switch to start the tracker again.
Decision 0003 records the change.

## Risks / Trade-offs

A link can lose its target if an edit removes too much. Check the rendered links and try them in a browser.
