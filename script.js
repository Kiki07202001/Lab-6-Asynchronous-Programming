// Understanding Promises
function simplePromise() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve('Promise completed!');
    }, 1000);
  });
}

// Create fetchUserProfile(userId)

function fetchUserProfile(userId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = {
        id: userId,
        name: 'Kiera Brusey',
        email: 'kbrusey@email.com',
        username: 'kbrusey'
      };
      resolve(user);
    }, 1000);
  });
}

// Create fetchUserPosts(userId)
function fetchUserPosts(userId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
          const posts = [
            { postId: 1, userId: userId, title: `Post by John B`, content: 'I love my vacation' },
            { postId: 2, userId: userId, title: `Post by Mary R`, content: 'I think my cat is broken' },
            { postId: 3, userId: userId, title: `Post by Bernard F`, content: 'My grandma thinks I can fly' },
        ];
        resolve(posts);
    }, 1500);
    });

}

// Create fetchPostComments(postId)

function fetchPostComments(postId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const comments = [
                { commentId: 1, postId: postId, username: 'Johngoescrzy', comment: 'I wanna goto Mexicoo'},
                { commentId: 2, postId: postId, username: 'MaryISKEWL', comment: 'Orange cat activities'},
                { commentId: 3, postId: postId, username: 'Bernardyep', comment: 'Time for retirement home'},
            ];
            resolve(comments);
        }, 2000);
    });
}

// Sequential Fetching

async function fetchDataSequentially(userId) {
  console.log('Starting sequential fetch...');
  const startTime = Date.now();
  
  try {
    const user = await fetchUserProfile(userId)
    console.log('User profile retrieved');
    
    const posts = await fetchUserPosts(userId)
    console.log('Posts retrieved');
    
    for (const post of posts) {
        try {
            const comments = await fetchPostComments(post.postId);
            post.comments = comments;
        } catch(error) {
            post.comments = [
                { comment: 'failed to load comments.'}
            ];
        }

        console.log(`Comments retrived for post ${post.postId}`);
    
    }
    const endTime = Date.now();
    console.log(`Sequential fetch took ${endTime - startTime}ms`);
    
    return {
        user,
        posts
    };
    
  } catch (error) {
    console.error('Error in sequential fetch:', error.message);
  }
}

// Parallel Fetching

async function fetchDataInParallel(userId) {
  console.log('Starting parallel fetch...');
  const startTime = Date.now();
  
  try {
    const [user, posts] = await Promise.all([
        fetchUserProfile(userId),
        fetchUserPosts(userId)
    ])

    console.log('User and posts retrieved simultaneously');
    
    const allCommentPromises = posts.map(post => 
        fetchPostComments(post.postId)
    );
    const allComments = await Promise.allSettled(allCommentPromises)
    
    posts.forEach((post, index) => {
        if (allComments[index].status === 'fulfilled') {
            post.comments = allComments[index].value;
        } else {
            post.comments = [
                { comment: 'Failed to load comments.'}
            ];
        }
    });

    const endTime = Date.now();
    console.log(`Parallel fetch took ${endTime - startTime}ms`);
    
    return {
        user,
        posts
    };
    
  } catch (error) {
    console.error('Error in parallel fetch:', error.message);
    throw error
  }
}

// Make Functions Unreliable

function fetchPostComments(postId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      
      if (Math.random() < 0.3) {
        reject(new Error('Failed to fetch comments'));
        return;
      }
      
      const comments = [
                { commentId: 1, postId: postId, username: 'userId.username', comment: 'ur vacay sucks >:('},
                { commentId: 2, postId: postId, username: 'userId.username', comment: 'haha cats love cats'},
                { commentId: 3, postId: postId, username: 'userId.username', comment: 'time for retirement home lol'},
            ];
      resolve(comments);
    }, 2000);
  });
}

// Handle Errors Gracefully

async function fetchDataWithErrorHandling(userId) {
  try {
    const result = await Promise.allSettled([
        fetchDataInParallel(userId),
        fetchDataSequentially(userId)
    ]);
    

  } catch (error) {
    console.error(`${Error} : error has occurred `);
 }
    console.log(result);

    console.log(`Some Data could not be fetched.`)
}

// Create Master Function

async function getUserContent(userId) {
  console.log('=== Fetching all user content ===');
  
  try {
    // Step 1: Fetch user profile
    const user = await fetchUserProfile(userId);
    console.log('Step 1: User profile retrieved -', user.name);
    
    // Step 2: Fetch user's posts
    const posts = await fetchUserPosts(userId);
    console.log('Step 2: Posts retrieved -', posts.length);
    
    // Step 3: Fetch comments for all posts
    const comments = await Promise.all(posts.map(post => fetchPostComments(post.postId)))
    console.log('Step 3: Comments retrieved');
    
    // Step 4: Combine all data into one object
    const allContent = {
      user: user,
      posts: posts,
      comments: comments
    };
    
    return allContent;
    
  } catch (error) {
    console.error('Failed to fetch user content:', error.message);
    throw error;
  }
}

// Connect Buttons to Functions

document.getElementById('sequentialBtn').addEventListener('click', async () => {
const container = document.getElementById('output');
  try {
    const data = await fetchDataSequentially(1);
    displayResults(data, container);
  } catch (error) {
    console.error(error);
    container.textContent = 'Failed to fetch data.';
  }
});
 
document.getElementById('parallelBtn').addEventListener('click', async () => {
  const container = document.getElementById('output');

  try {
    const data = await fetchDataInParallel(1);
    displayResults(data, container);
  } catch (error) {
    console.error(error);
    container.textContent = 'Failed to fetch data.';
  }
});

// Format the Output

function displayResults(data, container) {
  container.innerHTML = '';


  const userInfoDiv = document.createElement('div');

  const postTitle = document.createElement('h2');
    postTitle.textContent = 'User Profile';

  const name = document.createElement('p');
    name.textContent = `Name: ${data.user.name}`;

  const email = document.createElement('p');
    email.textContent = `Email: ${data.user.email}`;

  const username = document.createElement('p');
    username.textContent = `Username: ${data.user.username}`;

  userInfoDiv.append(postTitle, name, email, username);
  container.appendChild(userInfoDiv);

data.posts.forEach(post => {

    const postDiv = document.createElement('div');

    const postTitle = document.createElement("h3");
        postTitle.textContent = post.title;
        postDiv.appendChild(postTitle);

    const postContent = document.createElement("h3");
        postContent.textContent = post.content;
        postDiv.appendChild(postContent);

    if (post.comments) {
        post.comments.forEach(commentPara => {
            const comments = document.createElement('p');
            comments.textContent = `Comment: ${commentPara.comment}`;

            postDiv.appendChild(comments);
        });
    }
    container.appendChild(postDiv);
});

}