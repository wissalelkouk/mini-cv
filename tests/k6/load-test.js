import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'https://staging.portfolio.local';

export const options = {
  insecureSkipTLSVerify: true,
  vus: 5,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1000'],
    checks: ['rate>0.99'],
  },
};

export default function () {
  for (const path of ['/api/projects', '/api/skills']) {
    const res = http.get(`${BASE_URL}${path}`);
    check(res, { 'statut 200': (r) => r.status === 200 });
  }
  sleep(1);
}
