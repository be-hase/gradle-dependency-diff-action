# gradle-dependency-diff-action

[![GitHub Super-Linter](https://github.com/actions/typescript-action/actions/workflows/linter.yml/badge.svg)](https://github.com/super-linter/super-linter)
![CI](https://github.com/actions/typescript-action/actions/workflows/ci.yml/badge.svg)
[![Check dist/](https://github.com/actions/typescript-action/actions/workflows/check-dist.yml/badge.svg)](https://github.com/actions/typescript-action/actions/workflows/check-dist.yml)
[![CodeQL](https://github.com/actions/typescript-action/actions/workflows/codeql-analysis.yml/badge.svg)](https://github.com/actions/typescript-action/actions/workflows/codeql-analysis.yml)
[![Coverage](./badges/coverage.svg)](./badges/coverage.svg)

## What's this action?

- Executes
  [dependency-tree-diff](https://github.com/JakeWharton/dependency-tree-diff)
  for PRs and reports dependency differences.
- The dependency differences are reported as GitHub Checks.
  - Since GitHub Checks have a character limit of 65,535, multiple GitHub Checks
    will be created if there are many differences.
  - If the limit is exceeded for a single project, the output will be truncated.
    The full differences are always written to the `result-dir` output, which
    you can upload as an artifact (see
    [Upload the full report](#upload-the-full-report-optional)).
- When there are dependency differences, the following feedback is provided (can
  be disabled via settings):
  - Posts the GitHub Checks URL as a PR comment.
  - Adds a PR label.
- Supports Gradle multi-project setups.

## Getting Start

### Requirements

- v3 no longer uploads an actions artifact by itself, and the `upload-artifact`
  input has been removed. If you relied on it, add an `actions/upload-artifact`
  step as shown in [Upload the full report](#upload-the-full-report-optional).
- v2 (and later) runs on the Node 24 runtime, which requires
  [GitHub Actions Runner v2.327.1 or later](https://github.com/actions/runner/releases/tag/v2.327.1).
  GitHub-hosted runners already satisfy this. If you use self-hosted runners or
  GitHub Enterprise Server, make sure your runner is up to date before
  upgrading, since floating major tags pick up new releases automatically.
- The floating `v1` tag will also move to the Node 24 runtime in a future
  release. If your runner cannot be updated (e.g. older GitHub Enterprise
  Server), pin to a release that still runs on Node 20 — currently `v1.1.3` — or
  to a commit SHA, instead of a floating major tag.

### Apply `project-report` plugin

Please apply the project-report plugin to the project where you want to obtain
the dependency differences.

```kotlin
plugins {
    //...
    `project-report` // HERE !
}
```

### Write a workflow

Start by writing a workflow like the one below. It’s very easy to get started.

```yaml
name: CI
on:
  pull_request:

jobs:
  dependencies-diff:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17
      - uses: be-hase/gradle-dependency-diff-action@v3
```

### Upload the full report (optional)

The action writes the full report (`result.html` and one text file per project
and configuration) to the directory given by the `result-dir` output. To keep
it, upload it with
[actions/upload-artifact](https://github.com/actions/upload-artifact):

```yaml
- id: dependency-diff
  uses: be-hase/gradle-dependency-diff-action@v3
- if: steps.dependency-diff.outputs.has-diff == 'true'
  uses: actions/upload-artifact@v7
  with:
    name: gradle-dependency-diff-action-result
    path: ${{ steps.dependency-diff.outputs.result-dir }}
```

On GitHub Enterprise Server, use the `upload-artifact` version that your server
supports (`actions/upload-artifact@v4` and later are not supported on GHES).

## Report Samples

The appearance of the PR:

![screenshot1](docs/screenshot1.png)

The appearance of the Checks:

![screenshot2](docs/screenshot2.png)

The HTML report (`result.html` in `result-dir`):

![screenshot3](docs/screenshot3.png)

## Configuration

| Name              | Description                                                                              | Default Value       |
| ----------------- | ---------------------------------------------------------------------------------------- | ------------------- |
| `tool-version`    | Version of [dependency-tree-diff](https://github.com/JakeWharton/dependency-tree-diff)   | 1.2.1               |
| `configurations`  | Target dependency configurations. Multiple values can be specified, separated by commas. | runtimeClasspath    |
| `post-pr-comment` | If true, posts a PR comment when there are dependency differences.                       | true                |
| `update-pr-body`  | If true, updates the PR body when there are dependency differences.                      | false               |
| `assign-label`    | If true, adds a PR label when there are dependency differences.                          | true                |
| `label-name`      | Label name used with assign-label.                                                       | dependencies-change |
| `token`           | Token used by this action.                                                               | ${{ github.token }} |

### Outputs

| Name         | Description                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------- |
| `has-diff`   | `'true'` if there are dependency differences, otherwise `'false'`.                                    |
| `result-dir` | Directory containing the full report (`result.html` and one text file per project and configuration). |

## FAQ

<details>
<summary>Error: Task 'dependencyReport' not found in root project</summary>

The project-report plugin may not be applied to the base branch of the Pull
Request.

</details>

## Contribute

```shell
# Install the dependencies
npm install

# Run the tests
npm test

# Package the TypeScript for distribution
npm run bundle

# ...etc. See package.json
```

This [template](https://github.com/actions/typescript-action) is used as a
reference.
