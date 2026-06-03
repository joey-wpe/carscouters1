#!/bin/bash

# Overnight image generation script
# Generates all remaining vehicle images with rate limit protection

echo "🌙 Starting overnight image generation..."
echo "This will run in batches with 90-second pauses to avoid rate limits."
echo ""

TOTAL_NEEDED=438
GENERATED=0
BATCH_NUM=1

while [ $GENERATED -lt $TOTAL_NEEDED ]; do
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "🔄 Batch $BATCH_NUM - $(date '+%H:%M:%S')"
    echo "   Progress: $GENERATED/$TOTAL_NEEDED images"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""

    # Run generation (limit 100 but rate limit protection built in)
    pnpm generate-images

    # Count how many new images were created this batch
    NEW_IMAGES=$(ls -1 public/images/vehicles/*.jpg 2>/dev/null | wc -l)
    BATCH_COUNT=$((NEW_IMAGES - 213 - GENERATED))

    if [ $BATCH_COUNT -le 0 ]; then
        echo ""
        echo "⚠️  No new images generated. Might be done or hit rate limit."
        echo "   Waiting 2 minutes before retry..."
        sleep 120
    else
        GENERATED=$((GENERATED + BATCH_COUNT))
        echo ""
        echo "✅ Generated $BATCH_COUNT images this batch"
        echo "📊 Total progress: $GENERATED/$TOTAL_NEEDED"

        if [ $GENERATED -lt $TOTAL_NEEDED ]; then
            echo ""
            echo "⏸️  Waiting 90 seconds for rate limit cooldown..."
            sleep 90
        fi
    fi

    BATCH_NUM=$((BATCH_NUM + 1))
    echo ""
done

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎉 COMPLETE!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
FINAL_COUNT=$(ls -1 public/images/vehicles/*.jpg 2>/dev/null | wc -l)
echo "✅ Total images generated: $FINAL_COUNT"
echo "⏰ Finished at: $(date '+%Y-%m-%d %H:%M:%S')"
echo ""
echo "Next steps:"
echo "1. Check the images in public/images/vehicles/"
echo "2. Verify they look good"
echo "3. Deploy to production!"
