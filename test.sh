#!/bin/bash

echo "🚀 Testing Next.js Security Demo"
echo "================================="

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 5

# Test POST API
echo "📝 Testing comment creation..."
curl -s -X POST http://localhost:3000/api/comments \
  -H "Content-Type: application/json" \
  -d '{"content":"Test comment from script"}' | jq . || echo "Failed to create comment"

# Test GET API
echo "📖 Testing comment retrieval..."
curl -s http://localhost:3000/api/comments | jq . || echo "Failed to retrieve comments"

# Test XSS vulnerability (legacy endpoint)
echo "🔓 Testing XSS vulnerability (legacy)..."
curl -s "http://localhost:3000/api/comments?comment=%3Cscript%3Ealert%28%27XSS%27%29%3C%2Fscript%3E" | grep -q "<script>alert('XSS')</script>" && echo "✅ Legacy XSS vulnerability confirmed" || echo "❌ Legacy XSS test failed"

# Test XSS via Markdown (new and more realistic)
echo "🔥 Testing XSS via Markdown..."
curl -s -X POST http://localhost:3000/api/comments \
  -H "Content-Type: application/json" \
  -d '{"content":"**<script>alert(\"Markdown XSS!\")</script>**"}' | jq . || echo "Failed to create Markdown XSS comment"

# Test XSS via image link
echo "🖼️ Testing XSS via malicious image..."
curl -s -X POST http://localhost:3000/api/comments \
  -H "Content-Type: application/json" \
  -d '{"content":"![XSS](javascript:alert(\"Image XSS!\"))"}' | jq . || echo "Failed to create image XSS comment"

# Test XSS via link
echo "🔗 Testing XSS via malicious link..."
curl -s -X POST http://localhost:3000/api/comments \
  -H "Content-Type: application/json" \
  -d '{"content":"[Click me](javascript:alert(\"Link XSS!\"))"}' | jq . || echo "Failed to create link XSS comment"

# Verify comments contain rendered HTML
echo "🎨 Testing Markdown rendering..."
COMMENTS=$(curl -s http://localhost:3000/api/comments)
echo "$COMMENTS" | grep -q "<strong>" && echo "✅ Markdown rendering confirmed" || echo "❌ Markdown rendering failed"

# Test XSS execution indicator (would need browser automation for full test)
echo "🔴 Testing XSS execution indicator..."
echo "$COMMENTS" | grep -q "xssDemoExecuted" && echo "✅ XSS script present in rendered content" || echo "❌ XSS script not found"

# Test metrics endpoint
echo "📊 Testing metrics endpoint..."
METRICS=$(curl -s http://localhost:3000/api/metrics)
echo "$METRICS" | grep -q "nextjs_api_requests_total" && echo "✅ Metrics endpoint working" || echo "❌ Metrics endpoint failed"

# Test endpoint tracking
echo "🔗 Testing endpoint tracking..."
echo "$METRICS" | grep -q "nextjs_endpoints_accessed" && echo "✅ Endpoint tracking working" || echo "❌ Endpoint tracking failed"

# Test Prometheus scraping
echo "📈 Testing Prometheus scraping..."
PROM_TARGETS=$(curl -s http://localhost:9090/api/v1/targets)
echo "$PROM_TARGETS" | grep -q '"health":"up"' && echo "✅ Prometheus scraping working" || echo "❌ Prometheus scraping failed"

echo "🎯 All tests completed!"