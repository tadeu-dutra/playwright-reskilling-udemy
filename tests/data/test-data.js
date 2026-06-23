export const testData = {
    user: {
        // username: 'tadeu@test.com',
        // password: 'Test@123',
        username: 't4d3u@test.com',
        password: 'T@d3u@123',
    },
    event: {
        name: '',
        date: '',
        totalSeats: '100',
        bookingRef: '',
        seatsBeforeBooking: '',
        seatsAfterBooking: ''
    },
    hookhub: {
        sampleHooks: [
            {
                name: 'appium-mcp',
                category: 'Mobile Testing',
                description: 'MCP server for Appium mobile automation testing',
                repoLink: 'https://github.com/modelcontextprotocol/servers/tree/main/src/appium'
            },
            {
                name: 'filesystem-mcp',
                category: 'File Management',
                description: 'MCP server for filesystem operations and file management',
                repoLink: 'https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem'
            },
            {
                name: 'git-mcp',
                category: 'Development Tools',
                description: 'MCP server for Git repository operations and version control',
                repoLink: 'https://github.com/modelcontextprotocol/servers/tree/main/src/git'
            },
            {
                name: 'web-inspector-mcp',
                category: 'Web Testing',
                description: 'MCP server for web page inspection and browser automation',
                repoLink: 'https://github.com/modelcontextprotocol/servers/tree/main/src/web-inspector'
            }
        ],
        categories: ['All', 'Mobile Testing', 'File Management', 'Development Tools', 'Web Testing'],
        baseUrl: 'http://localhost:3000' // Update based on actual application URL
    }
};