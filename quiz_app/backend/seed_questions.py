from sqlalchemy.orm import Session
from database import SessionLocal, engine
from models import Base, Question
import json

# Create tables
Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        return db
    finally:
        pass

# Comprehensive quiz questions based on the repository concepts
questions_data = [
    # Key Concepts - Easy
    {
        "question": "What does scalability mean in system design?",
        "options": ["The ability to handle increased load|The security of a system|The reliability of a system|The user interface design"],
        "correct_answer": "The ability to handle increased load",
        "explanation": "Scalability refers to a system's ability to handle increasing amounts of work by adding resources to the system.",
        "category": "Key Concepts",
        "difficulty": "easy"
    },
    {
        "question": "What does the 'A' in CAP theorem stand for?",
        "options": ["Availability|Accuracy|Authentication|Authorization"],
        "correct_answer": "Availability",
        "explanation": "CAP theorem states that in distributed systems, you can only guarantee 2 out of 3: Consistency, Availability, and Partition tolerance.",
        "category": "Key Concepts",
        "difficulty": "easy"
    },
    {
        "question": "What does ACID stand for in database transactions?",
        "options": ["Atomicity, Consistency, Isolation, Durability|Accuracy, Consistency, Integrity, Data|Authentication, Consistency, Isolation, Delivery|Atomicity, Completeness, Isolation, Durability"],
        "correct_answer": "Atomicity, Consistency, Isolation, Durability",
        "explanation": "ACID properties ensure reliable processing of database transactions.",
        "category": "Key Concepts",
        "difficulty": "easy"
    },
    
    # Key Concepts - Medium
    {
        "question": "In consistent hashing, what is the primary benefit of using virtual nodes?",
        "options": ["Better load distribution|Faster lookups|Reduced memory usage|Improved security"],
        "correct_answer": "Better load distribution",
        "explanation": "Virtual nodes help distribute keys more evenly across servers, preventing hotspots when servers are added or removed.",
        "category": "Key Concepts",
        "difficulty": "medium"
    },
    {
        "question": "Which rate limiting algorithm allows for burst traffic up to a certain limit?",
        "options": ["Token Bucket|Fixed Window|Leaky Bucket|Sliding Window"],
        "correct_answer": "Token Bucket",
        "explanation": "Token bucket algorithm allows burst traffic up to the bucket capacity while maintaining long-term rate limiting.",
        "category": "Key Concepts",
        "difficulty": "medium"
    },
    
    # Key Concepts - Hard
    {
        "question": "In the context of consensus algorithms, what is the Byzantine Generals Problem?",
        "options": ["A problem of achieving consensus in the presence of malicious actors|A load balancing challenge|A caching strategy issue|A database scaling problem"],
        "correct_answer": "A problem of achieving consensus in the presence of malicious actors",
        "explanation": "The Byzantine Generals Problem deals with achieving consensus in a distributed system where some components may be unreliable or malicious.",
        "category": "Key Concepts",
        "difficulty": "hard"
    },
    
    # Building Blocks - Easy
    {
        "question": "What is the primary purpose of a CDN (Content Delivery Network)?",
        "options": ["To deliver content faster to users|To store user data|To process payments|To authenticate users"],
        "correct_answer": "To deliver content faster to users",
        "explanation": "CDNs cache content at geographically distributed edge servers to reduce latency and improve user experience.",
        "category": "Building Blocks",
        "difficulty": "easy"
    },
    {
        "question": "What does DNS stand for?",
        "options": ["Domain Name System|Data Network Service|Distributed Node System|Dynamic Network Service"],
        "correct_answer": "Domain Name System",
        "explanation": "DNS translates human-readable domain names into IP addresses that computers use to identify each other.",
        "category": "Building Blocks",
        "difficulty": "easy"
    },
    {
        "question": "What is the main difference between SQL and NoSQL databases?",
        "options": ["SQL uses structured schemas, NoSQL is schema-flexible|SQL is faster than NoSQL|NoSQL is more secure|SQL only works with small data"],
        "correct_answer": "SQL uses structured schemas, NoSQL is schema-flexible",
        "explanation": "SQL databases use fixed schemas and ACID properties, while NoSQL databases offer flexible schemas and eventual consistency.",
        "category": "Building Blocks",
        "difficulty": "easy"
    },
    
    # Building Blocks - Medium
    {
        "question": "Which caching strategy writes data to cache and database simultaneously?",
        "options": ["Write-Through|Write-Back|Write-Around|Cache-Aside"],
        "correct_answer": "Write-Through",
        "explanation": "Write-through caching writes data to both cache and database simultaneously, ensuring consistency but with higher latency.",
        "category": "Building Blocks",
        "difficulty": "medium"
    },
    {
        "question": "What is database sharding?",
        "options": ["Horizontal partitioning of data across multiple databases|Vertical splitting of tables|Data compression technique|Backup strategy"],
        "correct_answer": "Horizontal partitioning of data across multiple databases",
        "explanation": "Sharding distributes data across multiple database instances to improve scalability and performance.",
        "category": "Building Blocks",
        "difficulty": "medium"
    },
    {
        "question": "Which load balancing algorithm considers server response times?",
        "options": ["Least Response Time|Round Robin|Random|IP Hash"],
        "correct_answer": "Least Response Time",
        "explanation": "Least Response Time algorithm routes requests to the server with the fastest response time and fewest active connections.",
        "category": "Building Blocks",
        "difficulty": "medium"
    },
    
    # Building Blocks - Hard
    {
        "question": "In distributed systems, what is the purpose of a vector clock?",
        "options": ["To track causality between events|To synchronize time across servers|To measure performance|To encrypt data"],
        "correct_answer": "To track causality between events",
        "explanation": "Vector clocks help determine the causal ordering of events in distributed systems without requiring synchronized clocks.",
        "category": "Building Blocks",
        "difficulty": "hard"
    },
    
    # Tradeoffs - Easy
    {
        "question": "What is the main difference between vertical and horizontal scaling?",
        "options": ["Vertical adds more power to existing machines, horizontal adds more machines|Vertical is cheaper than horizontal|Horizontal is always better|Vertical only works for databases"],
        "correct_answer": "Vertical adds more power to existing machines, horizontal adds more machines",
        "explanation": "Vertical scaling (scale up) increases the power of existing hardware, while horizontal scaling (scale out) adds more servers.",
        "category": "Tradeoffs",
        "difficulty": "easy"
    },
    {
        "question": "What is the difference between latency and throughput?",
        "options": ["Latency is response time, throughput is requests per second|They are the same thing|Latency is for databases, throughput is for web servers|Throughput is always higher than latency"],
        "correct_answer": "Latency is response time, throughput is requests per second",
        "explanation": "Latency measures the time to process a single request, while throughput measures the number of requests processed per unit time.",
        "category": "Tradeoffs",
        "difficulty": "easy"
    },
    
    # Tradeoffs - Medium
    {
        "question": "In the context of consistency models, what is eventual consistency?",
        "options": ["System will become consistent over time without guaranteeing when|System is always consistent|System is never consistent|System consistency depends on user input"],
        "correct_answer": "System will become consistent over time without guaranteeing when",
        "explanation": "Eventual consistency guarantees that if no new updates are made, the system will eventually converge to a consistent state.",
        "category": "Tradeoffs",
        "difficulty": "medium"
    },
    {
        "question": "What is the main advantage of asynchronous communication over synchronous?",
        "options": ["Better scalability and fault tolerance|Faster response times|Simpler implementation|Better data consistency"],
        "correct_answer": "Better scalability and fault tolerance",
        "explanation": "Asynchronous communication allows systems to continue processing without waiting for responses, improving scalability and resilience.",
        "category": "Tradeoffs",
        "difficulty": "medium"
    },
    
    # Tradeoffs - Hard
    {
        "question": "In CAP theorem, why can't you have all three guarantees simultaneously?",
        "options": ["Network partitions force a choice between consistency and availability|It's too expensive to implement|The technology doesn't exist yet|It would be too slow"],
        "correct_answer": "Network partitions force a choice between consistency and availability",
        "explanation": "During network partitions, you must choose between remaining available (potentially inconsistent) or maintaining consistency (potentially unavailable).",
        "category": "Tradeoffs",
        "difficulty": "hard"
    },
    
    # Architectural Patterns - Easy
    {
        "question": "What is the main characteristic of microservices architecture?",
        "options": ["Applications built as a suite of small, independent services|Single large application|Desktop-only applications|Database-first design"],
        "correct_answer": "Applications built as a suite of small, independent services",
        "explanation": "Microservices architecture breaks down applications into small, loosely coupled services that communicate over APIs.",
        "category": "Architectural Patterns",
        "difficulty": "easy"
    },
    {
        "question": "In client-server architecture, what is the primary role of the server?",
        "options": ["Provide services and resources to clients|Store user interface|Handle user input|Display data"],
        "correct_answer": "Provide services and resources to clients",
        "explanation": "Servers provide centralized services, data, and resources that multiple clients can access over a network.",
        "category": "Architectural Patterns",
        "difficulty": "easy"
    },
    
    # Architectural Patterns - Medium
    {
        "question": "What is the main benefit of event-driven architecture?",
        "options": ["Loose coupling between components|Faster processing|Simpler debugging|Lower costs"],
        "correct_answer": "Loose coupling between components",
        "explanation": "Event-driven architecture allows components to communicate through events, reducing dependencies and improving scalability.",
        "category": "Architectural Patterns",
        "difficulty": "medium"
    },
    {
        "question": "What is a key characteristic of serverless architecture?",
        "options": ["Functions run in stateless compute containers|Servers are always running|No database needed|Only works for web applications"],
        "correct_answer": "Functions run in stateless compute containers",
        "explanation": "Serverless architecture runs code in stateless, ephemeral containers managed by cloud providers, scaling automatically.",
        "category": "Architectural Patterns",
        "difficulty": "medium"
    },
    
    # Architectural Patterns - Hard
    {
        "question": "In peer-to-peer architecture, what is the main challenge for data consistency?",
        "options": ["No central authority to coordinate updates|Too many servers|Network is too slow|Security vulnerabilities"],
        "correct_answer": "No central authority to coordinate updates",
        "explanation": "P2P systems lack centralized coordination, making it challenging to maintain consistent data across all peers.",
        "category": "Architectural Patterns",
        "difficulty": "hard"
    },
    
    # System Design Interview Problems - Easy
    {
        "question": "When designing a URL shortener like TinyURL, what is the main component needed?",
        "options": ["Encoding/decoding algorithm and database|Only a web server|Just a database|Only caching"],
        "correct_answer": "Encoding/decoding algorithm and database",
        "explanation": "A URL shortener needs an algorithm to encode long URLs into short ones and a database to store the mappings.",
        "category": "Interview Problems",
        "difficulty": "easy"
    },
    {
        "question": "For a leaderboard system, which data structure is most suitable for ranking?",
        "options": ["Sorted Set (like Redis ZSET)|Array|Hash Map|Linked List"],
        "correct_answer": "Sorted Set (like Redis ZSET)",
        "explanation": "Sorted sets automatically maintain order by score and provide efficient operations for ranking and range queries.",
        "category": "Interview Problems",
        "difficulty": "easy"
    },
    
    # System Design Interview Problems - Medium
    {
        "question": "In designing WhatsApp, what is the main challenge for real-time messaging?",
        "options": ["Maintaining persistent connections at scale|Database design|User authentication|File storage"],
        "correct_answer": "Maintaining persistent connections at scale",
        "explanation": "Real-time messaging requires maintaining WebSocket connections for millions of users simultaneously.",
        "category": "Interview Problems",
        "difficulty": "medium"
    },
    {
        "question": "For a video streaming service like Netflix, what is the most critical component for performance?",
        "options": ["Content Delivery Network (CDN)|Database|Authentication service|Payment system"],
        "correct_answer": "Content Delivery Network (CDN)",
        "explanation": "CDNs are crucial for delivering video content with low latency by caching videos close to users geographically.",
        "category": "Interview Problems",
        "difficulty": "medium"
    },
    {
        "question": "When designing Twitter's timeline, what is the main tradeoff in timeline generation?",
        "options": ["Push vs Pull model for timeline updates|SQL vs NoSQL database|Horizontal vs Vertical scaling|Sync vs Async processing"],
        "correct_answer": "Push vs Pull model for timeline updates",
        "explanation": "Push model pre-computes timelines (faster reads, more storage), while pull model computes on-demand (slower reads, less storage).",
        "category": "Interview Problems",
        "difficulty": "medium"
    },
    
    # System Design Interview Problems - Hard
    {
        "question": "In designing Uber, what is the most complex algorithmic challenge?",
        "options": ["Real-time matching of drivers and riders|User authentication|Payment processing|Map rendering"],
        "correct_answer": "Real-time matching of drivers and riders",
        "explanation": "Optimal matching requires considering multiple factors: distance, ETAs, traffic, driver preferences, and dynamic pricing in real-time.",
        "category": "Interview Problems",
        "difficulty": "hard"
    },
    {
        "question": "For Google Docs collaboration, what is the main technical challenge?",
        "options": ["Operational Transformation for concurrent edits|File storage|User permissions|Version control"],
        "correct_answer": "Operational Transformation for concurrent edits",
        "explanation": "Operational Transformation ensures that concurrent edits from multiple users are properly merged and conflicts are resolved.",
        "category": "Interview Problems",
        "difficulty": "hard"
    },
    {
        "question": "In designing a distributed web crawler like Google's, what is the biggest scalability challenge?",
        "options": ["Avoiding duplicate URLs and coordinating crawling across machines|Storing web pages|Parsing HTML|Network bandwidth"],
        "correct_answer": "Avoiding duplicate URLs and coordinating crawling across machines",
        "explanation": "Distributed crawling requires coordination to avoid crawling the same URLs multiple times and respect robots.txt across machines.",
        "category": "Interview Problems",
        "difficulty": "hard"
    }
]

def seed_questions():
    db = get_db()
    
    # Clear existing questions
    db.query(Question).delete()
    
    # Add new questions
    for q_data in questions_data:
        question = Question(
            question=q_data["question"],
            options=q_data["options"][0],  # Already pipe-separated
            correct_answer=q_data["correct_answer"],
            explanation=q_data["explanation"],
            category=q_data["category"],
            difficulty=q_data["difficulty"]
        )
        db.add(question)
    
    db.commit()
    db.close()
    print(f"Successfully added {len(questions_data)} questions to the database!")

if __name__ == "__main__":
    seed_questions()

