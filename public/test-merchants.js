// Test script to debug merchant fetching
console.log('Testing merchant API...');

async function testMerchantAPI() {
  try {
    const response = await fetch('http://localhost:1337/api/users?populate[role]=*');
    const data = await response.json();
    
    console.log('API Response:', data);
    console.log('Total users:', data.data.length);
    
    const merchants = data.data.filter(user => {
      console.log(`User ${user.username}: role.type = ${user.role?.type}`);
      return user.role && user.role.type === 'merchant';
    });
    
    console.log('Merchants found:', merchants.length);
    console.log('Merchant details:', merchants.map(m => ({
      username: m.username,
      id: m.id,
      business_name: m.business_name
    })));
    
    return merchants.length;
  } catch (error) {
    console.error('Error:', error);
    return 0;
  }
}

testMerchantAPI();
