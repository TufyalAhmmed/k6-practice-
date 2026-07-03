import http from 'k6/http';
import { sleep, check, group } from 'k6';
import { htmlReport } from
    "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

const BASE_URL = __ENV.BASE_URL || 'https://test.k6.io';
export const options = {
    // vus: 5,
    // duration: '10s',
    // stages: [k6 stages can be used to simulate load over time]think of stages as a way to define how the load test will progress over time. Each stage has a duration and a target number of virtual users (VUs). The test will ramp up or down the number of VUs according to the defined stages. This allows you to simulate different load scenarios, such as gradually increasing traffic, maintaining a steady load, or ramping down after a peak.
    stages: [
        { duration: '5s', target: 10 }, // ramp up to 10 users over 5 seconds
        { duration: '10s', target: 10 }, // stay at 10 users for 10 seconds
        { duration: '5s', target: 0 }, // ramp down to 0 users over 5 seconds
    ],
    thresholds: {
        http_req_duration: ['p(95)<500'], // 95% of requests must complete below 500ms
    },
};
export default function () {
    group('Open Home Page', function () {
        const response = http.get(BASE_URL);
        check(response, {
            'status is 200': (r) => r.status === 200,
            // 'response body contains welcome text': (r) => r.body.includes('Welcome') || r.body.includes('Test page'),
        });
    });

    sleep(1)
    group('Open News Page', function () {
        const response = http.get(`${BASE_URL}/news.php`);
        check(response, {
            'News loaded': (r) => r.status === 200,
            // 'response body contains about text': (r) => r.body.includes('About') || r.body.includes('Test page'),
        });
    });
    sleep(1)
    group('Open Blogs Page', function () {
        const response = http.get(`${BASE_URL}/blog/`);
        check(response, {
            'Blogs loaded': (r) => r.status === 200,
            // 'response body contains about text': (r) => r.body.includes('About') || r.body.includes('Test page'),
        });
    });
    sleep(1)
}

export function handleSummary(data) {
    return {
        "reportRepotUserGroup.html": htmlReport(data),
    }
}

