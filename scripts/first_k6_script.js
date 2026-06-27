import http from 'k6/http';
import { sleep, check } from 'k6';
import { htmlReport } from
    "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

const BASE_URL = __ENV.BASE_URL || 'https://test.k6.io';
export const options = {
    vus: 5,
    duration: '10s',
    thresholds: {
        http_req_duration: ['p(95)<500'], // 95% of requests must complete below 500ms
    },
};
export default function () {
    const response = http.get(BASE_URL);
    check(response, {
        'status is 200': (r) => r.status === 200,
        // 'response body contains welcome text': (r) => r.body.includes('Welcome') || r.body.includes('Test page'),
    });
    sleep(1)
}

// export function handleSummary(data) {
//     return {
//         "report.html": htmlReport(data),
//     }
// }