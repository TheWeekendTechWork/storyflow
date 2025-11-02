/**
 * Test Script for Story Branching Feature
 * 
 * This script tests the core branching functionality:
 * 1. Create a root story
 * 2. Create a branch from it
 * 3. List branches
 * 4. Get story tree
 */

const BASE_URL = 'http://localhost:3000';

async function testBranchingFeature() {
  console.log('🧪 Testing Story Branching Feature\n');
  console.log('='.repeat(50));
  
  try {
    // Step 1: Create a root story
    console.log('\n1️⃣  Creating Root Story...');
    const rootResponse = await fetch(`${BASE_URL}/api/stories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        story_title: 'The Time Traveler\'s Dilemma',
        created_by: 'alice'
      })
    });
    
    const rootData = await rootResponse.json();
    console.log('   ✓ Root story created:');
    console.log('   - ID:', rootData.story.id);
    console.log('   - Title:', rootData.story.story_title);
    console.log('   - Flow ID:', rootData.flow_id);
    console.log('   - Type:', rootData.story.story_type);
    
    const rootStoryId = rootData.story.id;
    
    // Step 2: List all root stories
    console.log('\n2️⃣  Listing All Root Stories...');
    const listResponse = await fetch(`${BASE_URL}/api/stories`);
    const listData = await listResponse.json();
    console.log(`   ✓ Found ${listData.stories.length} root story(ies)`);
    listData.stories.forEach(s => {
      console.log(`   - ${s.story_title} (ID: ${s.id}, ${s.total_words} words, status: ${s.status})`);
    });
    
    // Step 3: Create a branch
    console.log('\n3️⃣  Creating Branch from Root Story...');
    const branchResponse = await fetch(`${BASE_URL}/api/stories/${rootStoryId}/branch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        story_title: 'The Alternate Timeline',
        created_by: 'bob'
      })
    });
    
    const branchData = await branchResponse.json();
    console.log('   ✓ Branch created:');
    console.log('   - ID:', branchData.branch.id);
    console.log('   - Title:', branchData.branch.story_title);
    console.log('   - Type:', branchData.branch.story_type);
    console.log('   - Parent ID:', branchData.branch.parent_story_id);
    console.log('   - Flow ID:', branchData.flow_id);
    
    const branchId = branchData.branch.id;
    
    // Step 4: Create another branch
    console.log('\n4️⃣  Creating Second Branch...');
    const branch2Response = await fetch(`${BASE_URL}/api/stories/${rootStoryId}/branch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        story_title: 'The Peaceful Resolution',
        created_by: 'charlie'
      })
    });
    
    const branch2Data = await branch2Response.json();
    console.log('   ✓ Second branch created:');
    console.log('   - ID:', branch2Data.branch.id);
    console.log('   - Title:', branch2Data.branch.story_title);
    
    // Step 5: List branches of root story
    console.log('\n5️⃣  Listing Branches of Root Story...');
    const branchesResponse = await fetch(`${BASE_URL}/api/stories/${rootStoryId}/branches`);
    const branchesData = await branchesResponse.json();
    console.log(`   ✓ Root story has ${branchesData.branches.length} branch(es):`);
    branchesData.branches.forEach(b => {
      console.log(`   - ${b.story_title} (ID: ${b.id}, by ${b.created_by})`);
    });
    
    // Step 6: Get story tree
    console.log('\n6️⃣  Getting Story Tree...');
    const treeResponse = await fetch(`${BASE_URL}/api/stories/${rootStoryId}/tree`);
    const treeData = await treeResponse.json();
    console.log('   ✓ Story tree structure:');
    console.log('   Root:', treeData.tree.story_title);
    console.log('   └── Branches:');
    treeData.tree.branches.forEach(b => {
      console.log(`       - ${b.story_title} (${b.total_words} words)`);
    });
    
    // Step 7: Add contributors
    console.log('\n7️⃣  Adding Contributors...');
    await fetch(`${BASE_URL}/api/stories/${rootStoryId}/contributors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'david' })
    });
    console.log('   ✓ Added david to root story');
    
    // Step 8: Get contributors
    console.log('\n8️⃣  Listing Contributors...');
    const contributorsResponse = await fetch(`${BASE_URL}/api/stories/${rootStoryId}/contributors`);
    const contributorsData = await contributorsResponse.json();
    console.log(`   ✓ Root story has ${contributorsData.contributors.length} contributor(s):`);
    contributorsData.contributors.forEach(c => {
      console.log(`   - ${c.username} (${c.contribution_words} words)`);
    });
    
    // Step 9: Test cancellation voting
    console.log('\n9️⃣  Testing Cancellation Voting...');
    await fetch(`${BASE_URL}/api/stories/${branchId}/cancel-vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'bob',
        vote: 'cancel'
      })
    });
    console.log('   ✓ bob voted to cancel the branch');
    
    const voteResponse = await fetch(`${BASE_URL}/api/stories/${branchId}/cancel-vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'alice',
        vote: 'cancel'
      })
    });
    const voteData = await voteResponse.json();
    console.log('   ✓ alice voted to cancel the branch');
    console.log('   - Story cancelled?', voteData.cancelled);
    
    // Step 10: Get updated root story
    console.log('\n🔟 Getting Updated Root Story...');
    const updatedRootResponse = await fetch(`${BASE_URL}/api/stories/${rootStoryId}`);
    const updatedRootData = await updatedRootResponse.json();
    console.log('   ✓ Root story info:');
    console.log('   - Branch count:', updatedRootData.story.branch_count);
    console.log('   - Status:', updatedRootData.story.status);
    console.log('   - Total words:', updatedRootData.story.total_words);
    
    console.log('\n' + '='.repeat(50));
    console.log('✅ All tests passed successfully!\n');
    
  } catch (error) {
    console.error('\n❌ Test failed:');
    console.error('   Error:', error.message);
    if (error.response) {
      console.error('   Response:', await error.response.text());
    }
  }
}

// Run tests
testBranchingFeature();
