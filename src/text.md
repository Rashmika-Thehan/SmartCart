// Content script to extract Daraz reviews
// This file runs in the context of the Daraz webpage

(function() {
  'use strict';

  // Main extraction function
  function extractReviews() {
    const reviews = [];
    
    // Daraz-specific selectors based on actual HTML structure
    const reviewContainer = document.querySelector('.mod-reviews');
    
    if (!reviewContainer) {
      console.log('Review container not found');
      return reviews;
    }

    // Get all review items - Daraz uses class="item"
    const reviewElements = reviewContainer.querySelectorAll('.item');
    
    console.log(`Found ${reviewElements.length} reviews using Daraz structure`);

    reviewElements.forEach((element, index) => {
      try {
        const review = extractReviewData(element, index);
        if (review.text && review.text.length > 0) {
          reviews.push(review);
        }
      } catch (err) {
        console.error('Error extracting review:', err);
      }
    });

    // Fallback: Try to extract from JSON-LD or script tags
    if (reviews.length === 0) {
      const scriptReviews = extractFromScripts();
      if (scriptReviews.length > 0) {
        return scriptReviews;
      }
    }

    return reviews;
  }

  function extractReviewData(element, index) {
    // Daraz-specific structure extraction
    
    // 1. Get review text from .item-content > .content
    const contentDiv = element.querySelector('.item-content .content');
    const reviewText = contentDiv ? contentDiv.innerText.trim() : '';
    
    // 2. Get rating from star images in .container-star
    const starContainer = element.querySelector('.container-star');
    const rating = extractRatingFromStars(starContainer);
    
    return {
      id: index + 1,
      text: reviewText,
      rating: rating,
      author: author,
      date: reviewDate,
      hasImages: hasImages,
      productUrl: window.location.href,
      productTitle: document.title
    };
  }

  function extractRatingFromStars(starContainer) {
    if (!starContainer) return null;
    
    // Count the number of star images
    const starImages = starContainer.querySelectorAll('img.star');
    
    if (starImages.length > 0) {
      return starImages.length.toString();
    }
    
    return null;
  }



  function extractFromScripts() {
    const reviews = [];
    const scripts = document.querySelectorAll('script[type="application/ld+json"], script');
    
    scripts.forEach(script => {
      try {
        const content = script.textContent;
        
        // Try to parse as JSON
        if (script.type === 'application/ld+json') {
          const data = JSON.parse(content);
          if (data.review || data.reviews) {
            const reviewData = data.review || data.reviews;
            const reviewArray = Array.isArray(reviewData) ? reviewData : [reviewData];
            
            reviewArray.forEach((r, idx) => {
              reviews.push({
                id: idx + 1,
                text: r.reviewBody || r.description || '',
                rating: r.reviewRating?.ratingValue || r.ratingValue || null,
                author: r.author?.name || r.author || 'Anonymous',
                date: r.datePublished || '',
                productUrl: window.location.href,
                productTitle: document.title
              });
            });
          }
        }
        
        // Look for review data in other scripts
        if (content.includes('review') && content.includes('{')) {
          const jsonMatches = content.match(/\{[^{}]*"review[s]?"[^{}]*\}/gi);
          if (jsonMatches) {
            jsonMatches.forEach(match => {
              try {
                const parsed = JSON.parse(match);
                if (parsed.review || parsed.text || parsed.comment) {
                  reviews.push({
                    text: parsed.review || parsed.text || parsed.comment,
                    rating: parsed.rating || parsed.score,
                    author: parsed.author || parsed.name || 'Anonymous',
                    date: parsed.date || parsed.time || ''
                  });
                }
              } catch (e) {
                // Not valid JSON
              }
            });
          }
        }
      } catch (err) {
        // Skip invalid JSON
      }
    });

    return reviews;
  }

  // Scroll to load lazy-loaded reviews
  async function scrollToLoadAllReviews() {
    return new Promise((resolve) => {
      // Look for Daraz's review section
      const reviewSection = document.querySelector('.mod-reviews');
      
      if (!reviewSection) {
        console.log('Review section not found for scrolling');
        resolve();
        return;
      }

      let scrollCount = 0;
      const maxScrolls = 15;
      let lastReviewCount = 0;

      const scrollInterval = setInterval(() => {
        // Scroll to bottom of review section
        reviewSection.scrollIntoView({ behavior: 'smooth', block: 'end' });
        window.scrollBy(0, 300);
        
        // Check if more reviews loaded
        const currentReviewCount = reviewSection.querySelectorAll('.item').length;
        
        scrollCount++;
        console.log(`Scroll attempt ${scrollCount}: ${currentReviewCount} reviews found`);
        
        // Stop if no new reviews or max scrolls reached
        if (currentReviewCount === lastReviewCount || scrollCount >= maxScrolls) {
          clearInterval(scrollInterval);
          console.log(`Finished scrolling. Total reviews: ${currentReviewCount}`);
          setTimeout(resolve, 1500); // Wait for final renders
        }
        
        lastReviewCount = currentReviewCount;
      }, 1200);
    });
  }

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'extractReviews') {
      (async () => {
        // Try to load all reviews first
        await scrollToLoadAllReviews();
        
        // Extract reviews
        const reviews = extractReviews();
        
        console.log(`Extracted ${reviews.length} reviews from Daraz`);
        sendResponse({ 
          reviews, 
          count: reviews.length,
          url: window.location.href
        });
      })();
      
      return true; // Keep message channel open for async response
    }
  });

  console.log('Daraz Review Extractor content script loaded');
})();