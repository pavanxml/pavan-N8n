# GitHub Actions Workflow Fix - Runner Provider Context Issue

## Problem
The composite action `.github/actions/setup-nodejs/action.yml` was failing because it attempted to use the `vars` context in conditionals, which is not available in composite actions. The error occurred on lines 65 and 69.

## Solution Applied

### 1. ✅ COMPLETED: `.github/actions/setup-nodejs/action.yml`
Added a new input parameter `runner-provider` to allow passing repository variables as inputs.

**Changes made:**
- Added `runner-provider` input with default value `'github'`
- Changed line 65: `if: ${{ inputs.enable-docker-cache == 'true' && inputs.runner-provider != 'github' }}`
- Changed line 69: `if: ${{ inputs.enable-docker-cache == 'true' && inputs.runner-provider == 'github' }}`

Commit: `dac3f201ce2d0a981f29d257883250a2fe213125`

### 2. ⏳ PENDING: Update all workflow files that call `setup-nodejs`

Three workflow files need to pass the new `runner-provider` input:

#### `.github/workflows/util-check-docs-urls.yml` (Line 22)
```yaml
      - name: Setup Node.js
        uses: ./.github/actions/setup-nodejs
        with:
          build-command: turbo build --filter=*nodes*
          runner-provider: ${{ vars.RUNNER_PROVIDER || 'github' }}
```

#### `.github/workflows/ci-master.yml` (Line 24)
```yaml
      - name: Setup and Build
        uses: ./.github/actions/setup-nodejs
        with:
          runner-provider: ${{ vars.RUNNER_PROVIDER || 'github' }}
```

#### `.github/workflows/ci-pull-requests.yml` (Two locations)

**Location 1 - Line 74 (install-and-build job):**
```yaml
      - name: Setup and Build
        if: fromJSON(steps.ci-filter.outputs.results).ci
        uses: ./.github/actions/setup-nodejs
        with:
          runner-provider: ${{ vars.RUNNER_PROVIDER || 'github' }}
```

**Location 2 - Line 107 (typecheck job):**
```yaml
      - name: Setup Node.js
        uses: ./.github/actions/setup-nodejs
        with:
          build-command: pnpm typecheck
          runner-provider: ${{ vars.RUNNER_PROVIDER || 'github' }}
```

## Workflow

The fix works by:
1. The composite action now accepts `runner-provider` as an input
2. Workflows pass `vars.RUNNER_PROVIDER` as the input value
3. The composite action conditionals use the input instead of accessing `vars` directly
4. Default fallback to `'github'` ensures compatibility if the variable is not set

## Testing

After applying these changes, the failing job should pass. The workflow will correctly:
- Use Blacksmith Docker builder when `vars.RUNNER_PROVIDER` is not `'github'`
- Use GitHub Actions Docker builder (fallback) when `vars.RUNNER_PROVIDER` equals `'github'`
- Default to GitHub behavior if the variable is not configured
