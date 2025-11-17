import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/latest/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import http from 'k6/http';
import { check } from 'k6';
import { Trend, Rate } from 'k6/metrics';

export const getDurationTrend = new Trend('get_duration', true);
export const statusCodeRate = new Rate('status_code_OK');

export const options = {
  thresholds: {
    http_req_duration: ['p(90)<6800'], 
    http_req_failed: ['rate<0.25'], 
  },
  stages: [
    { duration: '30s', target: 7 },
    { duration: '30s', target: 20 },
    { duration: '30s', target: 40 },
    { duration: '30s', target: 60 },
    { duration: '30s', target: 70 },
    { duration: '30s', target: 80 },
    { duration: '30s', target: 92 }
  ]
};

export function handleSummary(data) {
  return {
    './src/output/index.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true })
  };
}

export default function () {
  const baseUrl = 'https://api.escuelajs.co/api/v1';

  const params = {
    headers: {
      'Content-Type': 'application/json'
    }
  };

  const OK = 200;
  const res = http.get(`${baseUrl}/products`, params);
  getDurationTrend.add(res.timings.duration);
  statusCodeRate.add(res.status === OK);
  check(res, {
    'GET - Status 200': () => res.status === OK
  });
}
