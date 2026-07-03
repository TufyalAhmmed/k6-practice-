# K6 Practice Guide

Welcome to this repository. If you are new to performance testing, this is a simple place to start learning k6 without feeling overwhelmed.

Think of this repo as your first classroom for load testing. Instead of guessing how an application behaves under pressure, you will write small JavaScript scripts that simulate real users and measure the experience.

## Why this repo exists

This project is designed for beginners who want to learn the basics of k6 in a calm, practical way.

You will learn how to:
- send HTTP requests,
- simulate multiple users,
- add basic assertions with checks,
- define performance thresholds,
- and understand simple load testing concepts.

## What is k6?

k6 is an open-source performance testing tool. It helps you simulate many users hitting an application at the same time so you can see whether the system is fast, stable, and reliable.

Why developers and testers use it:
- It is lightweight and fast.
- It uses JavaScript, which is easy to learn.
- It works well in CI/CD pipelines.
- It gives useful metrics like response time, request rate, and failure rate.

## What is inside this repository?

This project is intentionally simple.

- [scripts/first_k6_script.js](scripts/first_k6_script.js) is your first k6 script.
- [.github/INSTRUCTIONS.md](.github/INSTRUCTIONS.md) contains detailed documentation about each script.
- The goal is to learn the basics of request testing, pacing, assertions, and thresholds.

## Your first steps

### 1. Install k6 on Windows

If you are using Windows, one of the easiest ways is with Chocolatey.

Open PowerShell as Administrator and run:

```powershell
Set-ExecutionPolicy Bypass -Scope Process -Force
choco install k6
```

To confirm the installation:

```powershell
k6 version
```

If you prefer, you can also install k6 with Winget or by downloading the ZIP manually.

### 2. Run your first test

From the repository root, run:

```powershell
k6 run .\scripts\first_k6_script.js
```

This starts the test and shows the results in the terminal.

## Understanding the sample script

The sample script in [scripts/first_k6_script.js](scripts/first_k6_script.js) is a beginner-friendly example. Let us break it down step by step.

### The imports

```javascript
import http from 'k6/http';
import { sleep, check } from 'k6';
```

These lines bring in the tools k6 needs:
- `http` lets you send HTTP requests.
- `sleep` adds a pause between actions.
- `check` lets you validate the response.

### The default function

```javascript
export default function () {
    const response = http.get(BASE_URL);
```

This is the heart of the test. k6 runs this function repeatedly for each virtual user during the test.

In simple words:
- one virtual user sends a request,
- waits a little,
- and repeats the action.

### Why sleep matters

```javascript
sleep(1)
```

`sleep(1)` adds a short pause so the test feels more realistic. Without it, the system would be hit too aggressively and the traffic would look unnatural.

Real users do not click nonstop. They pause, think, read, and then act.

### Checks as simple assertions

```javascript
check(response, {
    'status is 200': (r) => r.status === 200,
});
```

A check works like a simple pass/fail test.

It helps answer questions like:
- Did the request succeed?
- Did the response return the expected status code?

### Thresholds define success

```javascript
thresholds: {
    http_req_duration: ['p(95)<500'],
},
```

Thresholds are your performance gates. They tell k6 what is acceptable.

In this example, 95% of requests should finish in under 500 milliseconds.

## Core k6 concepts

### Virtual users (VUs)

A virtual user is a simulated user.

If you run with 5 VUs, k6 behaves like 5 users acting at the same time.

### Duration

The `duration` setting controls how long the test runs.

Example:

```javascript
export const options = {
    vus: 5,
    duration: '10s',
};
```

This means 5 virtual users will run for 10 seconds.

### Environment variables

The script uses a configurable base URL:

```javascript
const BASE_URL = __ENV.BASE_URL || 'https://test.k6.io';
```

This makes the script reusable across different environments.

Example:

```powershell
k6 run -e BASE_URL=https://test.k6.io .\scripts\first_k6_script.js
```

### Groups - Organizing test scenarios

A **group** is a way to organize and label different parts of your test. It helps you:

- **Separate different user flows**: Instead of testing one endpoint, you can test multiple pages or features within a single test.
- **Track performance separately**: Each group gets its own performance metrics in the report.
- **Identify bottlenecks**: You can see which specific part of your application is slow.
- **Make reports readable**: Groups appear as sections in the test report, making it easy to understand what was tested.

Think of groups like chapters in a book. Instead of reading one long story (one endpoint), you can divide the story into chapters (different pages or features), and measure how long each chapter takes.

#### Example: Testing multiple pages

The [scripts/userGroups.js](scripts/userGroups.js) script demonstrates groups in action:

```javascript
import { group } from 'k6';

export default function () {
    group('Open Home Page', function () {
        const response = http.get(BASE_URL);
        check(response, {
            'status is 200': (r) => r.status === 200,
        });
    });

    sleep(1);

    group('Open News Page', function () {
        const response = http.get(`${BASE_URL}/news.php`);
        check(response, {
            'News loaded': (r) => r.status === 200,
        });
    });

    sleep(1);

    group('Open Blogs Page', function () {
        const response = http.get(`${BASE_URL}/blog/`);
        check(response, {
            'Blogs loaded': (r) => r.status === 200,
        });
    });

    sleep(1);
}
```

**What this script does:**
1. Each virtual user opens the home page (group 1)
2. Waits 1 second (realistic pacing)
3. Opens the news page (group 2)
4. Waits 1 second
5. Opens the blogs page (group 3)
6. Waits 1 second
7. Repeats this entire flow for the duration of the test

#### How groups appear in reports

When you run this script, the test report shows metrics **grouped by section**:

```
📊 Test Report
│
├── Group - Open Home Page
│   ├── Requests: 41
│   ├── Checks: status is 200 ✓ 100%
│   └── Response time: avg 150ms
│
├── Group - Open News Page
│   ├── Requests: 41
│   ├── Checks: News loaded ✓ 100%
│   └── Response time: avg 160ms
│
└── Group - Open Blogs Page
    ├── Requests: 41
    ├── Checks: Blogs loaded ✓ 100%
    └── Response time: avg 155ms
```

This makes it easy to see that the home page responds in 150ms, news page in 160ms, and blogs page in 155ms.

#### Running the multi-group test

```powershell
k6 run .\scripts\userGroups.js
```

The test generates a detailed HTML report at `reportRepotUserGroup.html` showing performance for each group separately.

## Common beginner mistakes

Here are a few mistakes new learners often make:

- Thinking the test runs only once. In reality, it runs many times for each virtual user.
- Removing `sleep()` and making the load unrealistic.
- Confusing k6 with browser automation. k6 is mainly an HTTP-level performance tool, not a UI automation tool.
- Forgetting to add checks and thresholds. Without them, you know the request happened, but not whether it was successful or acceptable.

## A simple mental model

When you read a k6 script, try to answer four questions:

1. What do the users do? -> the `default` function
2. How many users are there? -> `vus`
3. How long does the test last? -> `duration`
4. What is considered acceptable? -> `checks` and `thresholds`

That is the core of k6.

## Next steps

Once you are comfortable with this example, try:
- sending requests to your own application,
- adding more checks,
- testing different load patterns,
- and adding thresholds for error rate and response time.

Performance testing becomes much easier when you start small and build step by step.

## Final takeaway

This repository is a beginner-friendly starting point for learning k6.

You are not just running a script. You are learning how to think like a performance engineer:
- simulate users,
- observe behavior,
- validate results,
- and set quality gates.

