#!/bin/bash

# --- Configuration ---
TARGET_URL="http://localhost:3000"
ACTION_ID="x"

# Charge utile de test (simule un appel de fonction malformé)
# C'est la ligne '0=["$F1"]&1={"id":"x","bound":null}' encodée
PAYLOAD='0=%5B%22%24F1%22%5D&1=%7B%22id%22%3A%22x%22%2C%22bound%22%3Anull%7D'

# --- Lancement du test ---
echo "🚀 Envoi de la requête de vérification des Server Actions sur $TARGET_URL..."

# Utilisation de curl
RESPONSE=$(curl -s -i -X POST "$TARGET_URL" \
    -H "Accept: text/x-component" \
    -H "Content-Type: application/x-www-form-urlencoded" \
    -H "Next-Action: $ACTION_ID" \
    --data "$PAYLOAD" \
    --connect-timeout 5)

# --- Analyse de la réponse ---

echo "--- Réponse brute ---"
echo "$RESPONSE"
echo "-------------------"

# Vérification du statut 404 et du message d'erreur
if echo "$RESPONSE" | grep -q "HTTP/1.1 404" && echo "$RESPONSE" | grep -q "Server action not found"; then
    echo "✅ Le serveur est en ligne et expose l'endpoint de Server Action."
    echo "⚠️ Le serveur est potentiellement vulnérable à CVE-2025-55184 (version 19.2.1 ou inférieure)."
elif echo "$RESPONSE" | grep -q "HTTP/1.1 200"; then
    echo "❌ Le serveur a répondu 200. Le test de vérification n'a pas réussi à identifier le point d'accès."
else
    echo "❌ Échec de la connexion ou réponse inattendue. Vérifiez l'URL ou l'état du serveur."
fi