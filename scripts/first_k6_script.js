import http from 'k6/http';
import { sleep, check } from 'k6';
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

//This script is a basic load testing script using k6. It defines a test that simulates virtual users (VUs) accessing a specified base URL. The test runs through defined stages, ramping up and down the number of users over time, and checks that the HTTP response status is 200. Additionally, it includes a threshold to ensure that 95% of requests complete in under 500 milliseconds. The script also has commented-out code for generating an HTML report of the test results.
//This script now answer 5 questions about the load test:
///1. What is the base URL being tested?
// The base URL being tested is 'https://test.k6.io', which can be overridden by setting the BASE_URL environment variable.
//2. How many virtual users (VUs) are simulated during the test?
// The test simulates a varying number of VUs over time, with a maximum of 10 VUs.
//3. What is the duration of each stage in the test?
// The stages have the following durations: 5 seconds to ramp up to 10 users, 10 seconds to maintain 10 users, and 5 seconds to ramp down to 0 users.
//4. What is the threshold for HTTP request duration?
// The threshold is that 95% of requests must complete below 500ms.
//5. How is the test result report generated?
// The test result report can be generated as an HTML file by uncommenting the handleSummary function and ensuring the htmlReport is properly configured.
//1.What users do>default function() { ... } defines the actions that each virtual user (VU) will perform during the test. In this case, each VU sends an HTTP GET request to the base URL and checks if the response status is 200. After the request, the VU sleeps for 1 second before repeating the process.
//2.how many users are simulated> The test simulates a maximum of 10 virtual users (VUs) during the test, as defined in the stages configuration. The number of users ramps up to 10, maintains that level for a period, and then ramps down to 0.
//3.how long does each stage last> Each stage has a specific duration: the first stage lasts 5 seconds to ramp up to 10 users, the second stage lasts 10 seconds to maintain 10 users, and the third stage lasts 5 seconds to ramp down to 0 users.
//4.what is accomplished by the check function> The check function is used to validate the response from the HTTP request. In this script, it checks if the response status is 200, indicating a successful request. If the check fails, it will be logged in the test results, helping to identify issues with the application under test.
//5.staged ramping of users> Staged ramping of users allows for simulating different load scenarios over time. By defining stages with specific durations and target user counts, the test can mimic real-world traffic patterns, such as gradually increasing load, maintaining a steady state, and then decreasing load. This helps in understanding how the application performs under varying levels of stress and identifying potential bottlenecks or performance issues.

//We have learned from this script:
//1.K6 set up and configuration: The script demonstrates how to set up a basic load test using k6, including defining the base URL, configuring stages for ramping users, and setting thresholds for performance metrics.
//2.Test execution and reporting: The script shows how to run a load test and generate reports to analyze the performance of the application under test.
//3. Performance validation: The use of the check function allows for validating the responses received during the test, ensuring that the application behaves as expected under load.
//4.load and checking: The script illustrates how to simulate load on a web application and check the responses to ensure they meet the expected criteria, such as response status and performance thresholds.
//5. Staged load testing: The script highlights the importance of staged load testing, where the number of virtual users is gradually increased and decreased over time to simulate real-world traffic patterns and assess the application's performance under different load conditions.
//6.VUs ramp up and down: The script demonstrates how to configure the ramping up and down of virtual users (VUs) in stages, allowing for a more realistic simulation of user behavior and traffic patterns during the load test.
