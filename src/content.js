(function(){
    'use strict';

    function extractReviews(){
        const reviews = [];
        const reviewsContainer = document.querySelector('.mod-reviews');

        if (!reviewsContainer) {
            console.log('No reviews container found');
            return reviews;
        }

        const reviewElements = reviewsContainer.querySelectorAll('.item');
        console.log(`Found ${reviewElements.length} reviews`);
        
        reviewElements.forEach((element, index) => {
            try{
                const review = extractReviewData(element, index);
                if(review.text && review.text.length > 0){
                    reviews.push(review);
                }
            } catch(err){
                console.log("Error extracting review data", err)
            }
            
        })
        return reviews;
    }

    function extractReviewData(element, index){
        const contentDiv = element.querySelector('.item-content .content');
        const reviewText = contentDiv ? contentDiv.innerText.trim() : '';
        
        const starContainer = document.querySelector('.container-star');
        const rating = extractRatingFromStars(starContainer);

        return {
            id: index + 1,
            text: reviewText,
            rating: rating
        }
    }

    function extractRatingFromStars(starContainer){
        if(!starContainer) return null;

        const starImages = starContainer.querySelectorAll('img.star');
        if(starImages.length > 0){
            return starImages.length.toString();
        }

        return null;
    }

    chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
        console.log("message received", req);

        if(req.type == "GET_REVIEWS"){
            const reviews = extractReviews();
            sendResponse({reviews: reviews});
        }
        return true;
    })
})();