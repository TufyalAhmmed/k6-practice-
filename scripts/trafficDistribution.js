import http from 'k6/http';
import { sleep, check, group } from 'k6';
import { htmlReport } from
    "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

const BASE_URL = __ENV.BASE_URL || 'https://test.k6.io';
const trafficDistribution = {
    home: 0.6, // 50% of traffic to the home page
    news: 0.2, // 30% of traffic to the news page
    blogs: 0.2, // 20% of traffic to the blogs page
};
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
    const randomValue = Math.random();
    if (randomValue < trafficDistribution.home) {
        group('Open Home Page', function () {
            const response = http.get(BASE_URL);
            check(response, {
                'status is 200': (r) => r.status === 200,
                // 'response body contains welcome text': (r) => r.body.includes('Welcome') || r.body.includes('Test page'),
            });
        });
        sleep(1)
    }
    else if (randomValue < trafficDistribution.home + trafficDistribution.blogs) {
        group('Open News Page', function () {
            const response = http.get(`${BASE_URL}/news.php`);
            check(response, {
                'News loaded': (r) => r.status === 200,
                // 'response body contains about text': (r) => r.body.includes('About') || r.body.includes('Test page'),
            });
        });
        sleep(1)
    }
    else {
        group('Open Blogs Page', function () {
            const response = http.get(`${BASE_URL}/blog/`);
            check(response, {
                'Blogs loaded': (r) => r.status === 200,
                // 'response body contains about text': (r) => r.body.includes('About') || r.body.includes('Test page'),
            });
        });
        sleep(1)
    }
}

export function handleSummary(data) {
    return {
        "reportReportTrafficDistribution.html": htmlReport(data),
    }
}

// 1/define traffic percentage> The trafficDistribution object defines the percentage of traffic for each page: 60% for the home page, 20% for the news page, and 20% for the blogs page.
//2.update script with realistic traffic distribution> The script uses a random value to determine which page to access based on the defined traffic distribution. It checks the random value against the cumulative percentages to decide whether to open the home page, news page, or blogs page.
//3.run and check results> The script runs the load test according to the defined stages and checks the response status for each page accessed. It generates an HTML report summarizing the test results, including the performance metrics and any failed checks.
//What simulates in real life > This script simulates a realistic user behavior pattern by distributing traffic across different pages of a website according to specified percentages. In real life, users may visit different sections of a website with varying frequencies, and this script mimics that behavior by randomly directing virtual users to the home page, news page, or blogs page based on the defined traffic distribution. This helps in understanding how the application performs under realistic usage scenarios and identifies potential performance bottlenecks across different parts of the site.
//I modeled real user behavior by defining a traffic distribution that reflects how users typically navigate a website. By assigning different percentages of traffic to the home page, news page, and blogs page, I aimed to replicate the varying levels of interest and engagement that real users exhibit when interacting with a website. This approach allows for a more accurate assessment of the application's performance under realistic conditions, as it takes into account the diverse ways in which users access and interact with different sections of the site.

