import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 100,
  duration: '5m',
  thresholds: {
    http_req_duration: ['p(95)<200', 'p(99)<500'],
    http_req_failed: ['rate<0.1'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  const categories = ['Dairy', 'Vegetables', 'Fruits', 'Grains', 'Organic'];
  const sortBy = ['price', 'createdAt', 'name'];

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const url = `${BASE_URL}/api/products?limit=20&offset=${Math.floor(Math.random() * 1000)}&category=${categories[Math.floor(Math.random() * categories.length)]}&sortBy=${sortBy[Math.floor(Math.random() * sortBy.length)]}`;

  const res = http.get(url, params);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 200ms': (r) => r.timings.duration < 200,
    'has pagination data': (r) => r.json('pagination') !== null,
  });

  const productId = Math.floor(Math.random() * 100000);
  const detailRes = http.get(
    `${BASE_URL}/api/products/${productId}`,
    params
  );

  check(detailRes, {
    'detail status is 200 or 404': (r) =>
      r.status === 200 || r.status === 404,
  });

  sleep(1);
}