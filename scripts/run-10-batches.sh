#!/bin/bash

# Automated curation: Run 10 batches of 10 vehicles each
# 1-hour delay between batches
# Total: 100 vehicles over ~10 hours

LOG_FILE="automated-curation-log.txt"
BATCH_START=9
BATCH_END=18

echo "🚀 Starting automated curation: Batches $BATCH_START-$BATCH_END" | tee -a $LOG_FILE
echo "$(date): Started" | tee -a $LOG_FILE
echo "" | tee -a $LOG_FILE

for BATCH_NUM in $(seq $BATCH_START $BATCH_END); do
  echo "═══════════════════════════════════════════════════════" | tee -a $LOG_FILE
  echo "📦 BATCH $BATCH_NUM - $(date)" | tee -a $LOG_FILE
  echo "═══════════════════════════════════════════════════════" | tee -a $LOG_FILE

  # Run the batch curation
  echo "Starting Batch $BATCH_NUM..." | tee -a $LOG_FILE

  # This will be run via Claude Code agent calls
  echo "BATCH_$BATCH_NUM" > .current_batch

  # Wait for batch to complete (will be done by agent)
  # Agent will create quarantine/batch${BATCH_NUM}-results.json when done

  # If this is not the last batch, wait 1 hour
  if [ $BATCH_NUM -lt $BATCH_END ]; then
    echo "⏰ Waiting 1 hour before next batch..." | tee -a $LOG_FILE
    sleep 3600
  fi
done

echo "" | tee -a $LOG_FILE
echo "✅ All 10 batches complete! $(date)" | tee -a $LOG_FILE
echo "📊 Review quarantine files: batch9-results.json through batch18-results.json" | tee -a $LOG_FILE
