#!/bin/bash

# Overnight image generation script using FAL.ai FLUX.1-dev
# Generates all remaining vehicle images
# Cost: ~$11 for 425 images at ~$0.025/image

echo "🌙 Starting FAL.ai image generation..."
echo "This will run in batches of 100 with minimal delays (FAL.ai is very fast)."
echo ""

TOTAL_NEEDED=415
GENERATED=0
BATCH_NUM=1

while [ $GENERATED -lt $TOTAL_NEEDED ]; do
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "🔄 Batch $BATCH_NUM - $(date '+%H:%M:%S')"
    echo "   Progress: $GENERATED/$TOTAL_NEEDED images"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""

    # Run generation (limit 100 per batch)
    pnpm generate-images

    # Count how many new images were created this batch
    NEW_IMAGES=$(ls -1 public/images/vehicles/*.jpg 2>/dev/null | wc -l)
    BATCH_COUNT=$((NEW_IMAGES - 236 - GENERATED)) # 236 already done (213 Gemini + 23 FAL tests)

    if [ $BATCH_COUNT -le 0 ]; then
        echo ""
        echo "⚠️  No new images generated. Checking if done or hit error..."
        echo "   Waiting 30 seconds before retry..."
        sleep 30
    else
        GENERATED=$((GENERATED + BATCH_COUNT))
        echo ""
        echo "✅ Generated $BATCH_COUNT images this batch"
        echo "📊 Total progress: $GENERATED/$TOTAL_NEEDED"

        # Calculate cost so far
        COST=$(echo "scale=2; ($GENERATED * 0.008)" | bc)
        echo "💰 Cost so far: \$$COST"

        if [ $GENERATED -lt $TOTAL_NEEDED ]; then
            echo ""
            echo "⏸️  Waiting 30 seconds before next batch..."
            sleep 30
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
TOTAL_COST=$(echo "scale=2; ($GENERATED * 0.008)" | bc)
echo "✅ Total images generated: $FINAL_COUNT"
echo "💰 Total cost: \$$TOTAL_COST (at \$0.008/image)"
echo "⏰ Finished at: $(date '+%Y-%m-%d %H:%M:%S')"
echo ""
echo "Next steps:"
echo "1. Check the images in public/images/vehicles/"
echo "2. Verify they look good"
echo "3. Deploy to production!"
