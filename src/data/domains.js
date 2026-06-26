// AWS SAA-C03 reference content, organized by official exam domain.
// Weights reflect the official exam guide domain breakdown.

export const DOMAINS = [
  {
    id: 'secure',
    name: 'Secure Architectures',
    weight: 30,
    color: 'magenta',
    blurb: 'IAM, network boundaries, data protection, and the principle of least privilege.',
    topics: [
      {
        id: 'iam-core',
        title: 'IAM Core Concepts',
        summary:
          'Users, groups, roles, and policies. Roles are assumed identities with temporary credentials — the answer to almost every "how does service A talk to service B securely" question.',
        points: [
          'Policies attach to users, groups, or roles — never directly to resources (except resource-based policies like S3 bucket policies).',
          'Roles > long-lived access keys. If you see a static access key in an exam scenario, it is almost always the wrong answer.',
          'Explicit DENY always wins, even over an explicit ALLOW elsewhere.',
          'Permission boundaries cap what an identity-based policy can grant — used to limit delegated admins.',
          'SCPs (Service Control Policies) operate at the Organization/OU level and restrict accounts, even the root user.',
        ],
        gotchas: [
          'Cross-account access = role + trust policy, not a shared user.',
          'IAM is global, not regional — no need to recreate users per region.',
        ],
      },
      {
        id: 'vpc-networking',
        title: 'VPC Networking Fundamentals',
        summary:
          'Subnets, route tables, NAT, and gateways. A subnet is "public" only because its route table sends 0.0.0.0/0 to an Internet Gateway — nothing else about it is special.',
        points: [
          'Internet Gateway (IGW): attached to the VPC, enables bidirectional internet access for resources with public IPs.',
          'NAT Gateway: lives in a public subnet, lets private subnet resources reach the internet outbound only.',
          'Route tables are evaluated per-subnet; a subnet is public/private purely based on its route table, not a checkbox.',
          'Security Groups are stateful (return traffic auto-allowed) and operate at the instance/ENI level.',
          'NACLs are stateless (must allow both directions explicitly) and operate at the subnet level, evaluated in rule-number order.',
          'VPC Peering is non-transitive — A↔B and B↔C does NOT mean A↔C.',
          'Transit Gateway solves the non-transitive peering problem at scale — hub-and-spoke for many VPCs.',
        ],
        gotchas: [
          'NACL rules process in numeric order and stop at first match — order matters, unlike Security Groups.',
          'PrivateLink/VPC Endpoints let you reach AWS services without traversing the public internet at all.',
        ],
      },
      {
        id: 'encryption-kms',
        title: 'Encryption & KMS',
        summary:
          'Encryption at rest and in transit, and who holds the keys. KMS is almost always the right answer when a scenario mentions "managed encryption keys."',
        points: [
          'SSE-S3: AWS owns and manages the keys entirely.',
          'SSE-KMS: AWS manages the keys, but you control access policy and get an audit trail via CloudTrail.',
          'SSE-C: you supply your own keys; AWS never stores them.',
          'KMS keys never leave the KMS service unencrypted — envelope encryption is the mechanism (a data key encrypts your data, KMS encrypts the data key).',
          'CloudHSM gives you dedicated, single-tenant hardware for keys when compliance requires it — more control, more management overhead.',
        ],
        gotchas: [
          'KMS API calls have regional request quotas — high-throughput encryption workloads can hit throttling.',
          '"I need full control of the physical security of my keys" almost always points to CloudHSM, not KMS.',
        ],
      },
      {
        id: 'security-services',
        title: 'Detection & Response Services',
        summary:
          'The alphabet soup of "who is watching the account" services — each one watches a different layer.',
        points: [
          'GuardDuty: threat detection using VPC flow logs, DNS logs, and CloudTrail — flags anomalous behavior.',
          'Macie: discovers and classifies sensitive data (PII) in S3 specifically.',
          'Inspector: automated vulnerability scanning for EC2, ECR images, and Lambda.',
          'Security Hub: aggregates findings from GuardDuty, Inspector, Macie, etc. into one dashboard.',
          'AWS Config: tracks resource configuration changes and compliance over time — not a security scanner, a configuration historian.',
          'WAF: protects against web exploits (SQLi, XSS) at Layer 7, attaches to ALB/CloudFront/API Gateway.',
          'Shield: DDoS protection — Standard is free and automatic, Advanced adds 24/7 DRT support and cost protection.',
        ],
        gotchas: [
          'If the scenario says "sensitive data in S3," think Macie, not GuardDuty.',
          'WAF stops Layer 7 attacks; Shield stops Layer 3/4 (volumetric) attacks. They solve different problems.',
        ],
      },
    ],
  },
  {
    id: 'resilient',
    name: 'Resilient Architectures',
    weight: 26,
    color: 'cyan',
    blurb: 'Multi-AZ, multi-region, decoupling, and designing for failure as the default assumption.',
    topics: [
      {
        id: 'availability-zones',
        title: 'Regions, AZs, and Edge Locations',
        summary:
          'The physical hierarchy underneath every resilience decision. An AZ is one or more physically separate data centers; a Region is a cluster of AZs.',
        points: [
          'Always design across at least 2 AZs for anything claiming high availability — a single AZ is a single point of failure.',
          'Multi-region is for disaster recovery or latency, not standard HA — it adds real cost and complexity.',
          'Edge locations (CloudFront) are separate from Regions/AZs entirely — there are far more of them, optimized for caching content close to users.',
        ],
        gotchas: [
          'A scenario asking for HA within normal latency budgets → multi-AZ. A scenario asking about surviving a full region outage → multi-region.',
        ],
      },
      {
        id: 'load-balancing-asg',
        title: 'Load Balancers & Auto Scaling',
        summary:
          'ELB distributes traffic, ASG keeps capacity matched to demand. They are usually paired, not interchangeable.',
        points: [
          'ALB: Layer 7, content-based routing (path/host rules), supports WebSockets — use for HTTP/HTTPS apps.',
          'NLB: Layer 4, handles millions of requests/sec with ultra-low latency, supports static IP — use for raw TCP/UDP performance.',
          'Gateway Load Balancer: Layer 3, for transparently inserting third-party virtual appliances (firewalls, IDS/IPS) into traffic flow.',
          'ASG scaling policies: target tracking (simplest, scale to keep a metric at a target), step scaling, scheduled scaling for predictable patterns.',
          'Launch templates (not launch configurations, which are legacy) define what an ASG actually launches.',
        ],
        gotchas: [
          'Cross-zone load balancing being off can create AZ imbalance with ALB — usually on by default for ALB, off by default for NLB.',
          '"Static IP for a load balancer" is the NLB tell — ALB does not support static IPs natively.',
        ],
      },
      {
        id: 'decoupling',
        title: 'Decoupling: SQS, SNS, EventBridge',
        summary:
          'Tightly coupled architectures fail together. These three services exist to let producers and consumers fail independently.',
        points: [
          'SQS: a queue — point-to-point, pull-based, messages consumed once and removed (or visibility-timeout retried).',
          'SNS: pub/sub — push-based fan-out to multiple subscribers (SQS queues, Lambda, email, HTTP endpoints) simultaneously.',
          'EventBridge: event bus with content-based routing rules — best when many event sources/targets and pattern matching are involved.',
          'SQS Standard: at-least-once delivery, best-effort ordering, near-unlimited throughput.',
          'SQS FIFO: exactly-once processing, strict ordering, throughput capped (300 msg/sec, or 3000 with batching).',
          'Dead-letter queues catch messages that fail processing repeatedly, for inspection rather than silent loss.',
        ],
        gotchas: [
          '"Fan-out to multiple consumers" almost always means SNS → multiple SQS queues, not one SQS queue with multiple readers.',
          'Visibility timeout too short = duplicate processing as multiple consumers grab the same unacknowledged message.',
        ],
      },
      {
        id: 'rds-resilience',
        title: 'RDS Multi-AZ vs Read Replicas',
        summary:
          'Two different problems that look similar on the exam: surviving a failure vs handling more read traffic.',
        points: [
          'Multi-AZ: synchronous standby in a different AZ, automatic failover, used purely for HA/DR — the standby is not readable.',
          'Read Replicas: asynchronous copies, can be in the same or different region, ARE readable, used to scale read throughput.',
          'You can combine both: Multi-AZ primary with cross-region read replicas for HA + read scaling + DR.',
          'Aurora replicas double as failover targets, unlike standard RDS read replicas — Aurora blurs this line a bit.',
        ],
        gotchas: [
          '"Reduce read load on the primary database" → read replica. "Survive an AZ outage with zero data loss and automatic failover" → Multi-AZ.',
        ],
      },
      {
        id: 'backup-dr',
        title: 'Backup & DR Strategies',
        summary:
          'Four standard disaster recovery patterns, ordered by cost vs recovery speed tradeoff — a near-guaranteed exam topic.',
        points: [
          'Backup & Restore: cheapest, slowest recovery (hours) — just backups sitting in S3/Glacier.',
          'Pilot Light: minimal core infrastructure always running (e.g. a database), rest scaled up on failover.',
          'Warm Standby: scaled-down but fully functional copy of the full environment, scaled up on failover.',
          'Multi-Site Active/Active: full production capacity running in two+ locations simultaneously — fastest recovery, most expensive.',
          'RTO (Recovery Time Objective): how long you can be down. RPO (Recovery Point Objective): how much data you can afford to lose.',
        ],
        gotchas: [
          'Lower RTO/RPO requirements always point toward the more expensive end of the DR spectrum — this tradeoff is the whole point of these questions.',
        ],
      },
    ],
  },
  {
    id: 'high-performing',
    name: 'High-Performing Architectures',
    weight: 24,
    color: 'lime',
    blurb: 'Storage, database, and compute selection — matching the right service to the access pattern.',
    topics: [
      {
        id: 's3-storage-classes',
        title: 'S3 Storage Classes',
        summary:
          'One service, many tiers — the exam tests whether you can match access pattern + retrieval time + cost to the right tier.',
        points: [
          'Standard: frequent access, millisecond retrieval, highest cost per GB.',
          'Standard-IA / One Zone-IA: infrequent access, still millisecond retrieval, lower storage cost but a retrieval fee. One Zone = cheaper, no AZ redundancy.',
          'Intelligent-Tiering: automatically moves objects between tiers based on access patterns — the answer when access patterns are unknown or unpredictable.',
          'Glacier Instant Retrieval: archive cost, millisecond retrieval — for rarely accessed data that still needs to be available instantly.',
          'Glacier Flexible Retrieval: minutes-to-hours retrieval, cheaper than Instant.',
          'Glacier Deep Archive: cheapest tier, 12-hour retrieval, for long-term compliance archives.',
        ],
        gotchas: [
          '"Unknown or changing access patterns" is the explicit signal for Intelligent-Tiering — do not overthink it.',
          'Lifecycle policies automate the transition between tiers over time; they are the mechanism, not a separate storage type.',
        ],
      },
      {
        id: 'database-selection',
        title: 'Database Selection',
        summary:
          'Relational vs key-value vs document vs in-memory vs graph — the exam tests recognizing which shape of data implies which service.',
        points: [
          'RDS: traditional relational (MySQL, PostgreSQL, etc.), structured schema, complex joins/transactions.',
          'Aurora: AWS-native relational, MySQL/PostgreSQL compatible, faster and more scalable than stock RDS engines, with Aurora Serverless for unpredictable workloads.',
          'DynamoDB: key-value/document NoSQL, single-digit millisecond latency at any scale, schema-less, the default answer for "massive scale, simple access patterns."',
          'ElastiCache (Redis/Memcached): in-memory caching layer in front of a database — for read-heavy workloads needing sub-millisecond latency.',
          'Neptune: graph database — relationships-first data like social networks or recommendation engines.',
          'Redshift: data warehouse for OLAP/analytics, columnar storage, not for transactional workloads.',
        ],
        gotchas: [
          '"Need complex joins and ACID transactions across tables" → relational (RDS/Aurora), not DynamoDB, no matter the scale.',
          '"Highly connected data, relationships are the point" → Neptune.',
          '"Analytics on huge historical datasets" → Redshift, not RDS.',
        ],
      },
      {
        id: 'caching',
        title: 'Caching Layers',
        summary:
          'Cache close to the consumer. Three different layers solve three different latency problems.',
        points: [
          'CloudFront: edge caching for content close to end users globally — static assets, video, even dynamic content via origin requests.',
          'ElastiCache: application-layer caching between your app and database — Redis adds persistence/replication, Memcached is simpler/multi-threaded.',
          'DAX (DynamoDB Accelerator): in-memory cache specifically in front of DynamoDB, microsecond latency, API-compatible so minimal code change.',
        ],
        gotchas: [
          'DAX is DynamoDB-specific — if the question is about caching reads for DynamoDB specifically, DAX beats generic ElastiCache as the precise answer.',
        ],
      },
      {
        id: 'compute-selection',
        title: 'Compute Selection',
        summary:
          'EC2 vs containers vs serverless — driven by how much operational control you need vs how variable the workload is.',
        points: [
          'EC2: full control over the OS, needed for specific licensing, custom kernels, or persistent long-running processes.',
          'ECS/EKS: containerized workloads; Fargate removes server management entirely (serverless containers), EC2 launch type gives more control/cost optimization at scale.',
          'Lambda: event-driven, sub-15-minute executions, scales to zero — ideal for unpredictable or intermittent workloads, pay only per invocation.',
          'Lambda is the default answer for "minimize operational overhead" and "pay only when code runs" type phrasing.',
        ],
        gotchas: [
          'Long-running (>15 min) or steady, predictable, high-throughput workloads push away from Lambda toward Fargate or EC2.',
        ],
      },
    ],
  },
  {
    id: 'cost-optimized',
    name: 'Cost-Optimized Architectures',
    weight: 20,
    color: 'orange',
    blurb: 'Pricing models, rightsizing, and matching commitment level to workload predictability.',
    topics: [
      {
        id: 'ec2-pricing',
        title: 'EC2 Pricing Models',
        summary:
          'The core cost-optimization lever on the exam: matching pricing model to workload predictability and interruptibility.',
        points: [
          'On-Demand: pay per second/hour, no commitment — for unpredictable, short-term, or spiky workloads.',
          'Reserved Instances: 1 or 3 year commitment for ~40-60% discount — for steady-state, predictable workloads.',
          'Savings Plans: similar discount to RIs but flexible across instance family/region — more flexible commitment-based discount.',
          'Spot Instances: up to 90% discount, but can be reclaimed with 2-minute warning — for fault-tolerant, interruptible workloads (batch processing, stateless web tiers).',
          'Dedicated Hosts/Instances: for compliance or licensing needing physical isolation — most expensive option.',
        ],
        gotchas: [
          '"Fault-tolerant, flexible start/end time, can handle interruption" is the Spot Instance tell.',
          '"Steady state, known for the next year" is the Reserved Instance/Savings Plan tell.',
        ],
      },
      {
        id: 'cost-tools',
        title: 'Cost Visibility & Governance Tools',
        summary:
          'Knowing what you are spending and why — separate tools for forecasting, tracking, and enforcing budgets.',
        points: [
          'Cost Explorer: visualize and analyze historical spend, forecast future costs, filter by tags/service.',
          'AWS Budgets: set thresholds and get alerted (or trigger actions) when spend/usage approaches a limit.',
          'Cost and Usage Report (CUR): the most detailed, granular billing data available — for deep custom analysis.',
          'Trusted Advisor: automated recommendations across cost, performance, security, and fault tolerance — flags idle/underutilized resources.',
          'Compute Optimizer: ML-driven rightsizing recommendations specifically for EC2, EBS, Lambda based on actual utilization.',
        ],
        gotchas: [
          '"Proactively alert before we overspend" → Budgets. "Analyze why we overspent last quarter" → Cost Explorer or CUR.',
        ],
      },
      {
        id: 'storage-lifecycle',
        title: 'Storage Cost Optimization',
        summary:
          'Most storage cost questions are really lifecycle policy questions in disguise.',
        points: [
          'S3 Lifecycle policies automatically transition objects to cheaper tiers (or expire them) based on age — set-and-forget cost control.',
          'EBS volumes billed regardless of attachment — unattached/idle volumes are a classic cost-optimization finding.',
          'EBS snapshots are incremental after the first — deleting old snapshots without breaking the chain matters less than people assume, since AWS manages dependencies internally.',
          'Right-sizing EBS volume type (gp3 vs io2 vs st1) to actual IOPS/throughput need rather than over-provisioning is a frequent rightsizing answer.',
        ],
        gotchas: [
          '"Data is rarely accessed after 30 days, must remain available" → lifecycle rule to IA/Glacier tiers, not manual migration.',
        ],
      },
    ],
  },
]

// Head-to-head comparisons — the decisions that actually trip people up.
export const COMPARISONS = [
  {
    id: 'rds-vs-dynamodb',
    domainId: 'high-performing',
    title: 'RDS/Aurora vs DynamoDB',
    left: { name: 'RDS / Aurora', points: ['Relational, structured schema', 'Complex joins & multi-table transactions', 'Vertical + read-replica scaling', 'SQL'] },
    right: { name: 'DynamoDB', points: ['Key-value / document, schema-less', 'Single-digit ms at any scale', 'Scales horizontally, near-infinite', 'Simple access patterns via partition/sort key'] },
    verdict: 'Pick relational when the data model needs joins and ACID guarantees across tables. Pick DynamoDB when access patterns are simple and known in advance, and scale is the priority.',
  },
  {
    id: 'alb-vs-nlb',
    domainId: 'resilient',
    title: 'ALB vs NLB vs Gateway LB',
    left: { name: 'ALB (Layer 7)', points: ['HTTP/HTTPS, WebSocket support', 'Path/host-based routing', 'Best for web apps & microservices'] },
    right: { name: 'NLB (Layer 4)', points: ['TCP/UDP, extreme performance', 'Static IP support', 'Best for raw throughput / low latency'] },
    verdict: 'ALB when you need content-aware routing for HTTP traffic. NLB when you need millions of req/sec, static IPs, or non-HTTP protocols. Gateway LB is the third option, for transparently inserting firewalls/appliances at Layer 3.',
  },
  {
    id: 'sqs-vs-sns-vs-eventbridge',
    domainId: 'resilient',
    title: 'SQS vs SNS vs EventBridge',
    left: { name: 'SQS', points: ['Point-to-point queue', 'Pull-based', 'One consumer per message'] },
    right: { name: 'SNS', points: ['Pub/sub fan-out', 'Push-based', 'Many subscribers per message'] },
    verdict: 'SQS decouples a producer from one consumer group. SNS broadcasts to many subscribers at once (often multiple SQS queues). EventBridge adds content-based routing rules on top of pub/sub when you have many event sources and need pattern matching, not just broadcast.',
  },
  {
    id: 'multiaz-vs-readreplica',
    domainId: 'resilient',
    title: 'Multi-AZ vs Read Replicas',
    left: { name: 'Multi-AZ', points: ['Synchronous standby', 'Automatic failover', 'Standby not readable', 'Solves: availability'] },
    right: { name: 'Read Replica', points: ['Asynchronous copy', 'Manual promotion only', 'Fully readable', 'Solves: read scaling'] },
    verdict: 'These solve different problems and are often combined. Multi-AZ is about surviving failure. Read replicas are about handling more read traffic.',
  },
  {
    id: 's3-storage-tiers',
    domainId: 'high-performing',
    title: 'S3 Storage Class Decision',
    left: { name: 'Known, frequent access', points: ['Standard: hot data, highest cost', 'Standard-IA: infrequent but instant', 'One Zone-IA: infrequent, no AZ redundancy, cheapest of the IA tiers'] },
    right: { name: 'Unknown / archival access', points: ['Intelligent-Tiering: unpredictable patterns, auto-optimizes', 'Glacier Instant: archive cost, instant retrieval', 'Glacier Flexible: minutes–hours retrieval', 'Glacier Deep Archive: cheapest, 12hr retrieval'] },
    verdict: 'If you know the access pattern, pick the tier that matches it directly. If you do not know or it varies, Intelligent-Tiering removes the guesswork.',
  },
  {
    id: 'spot-vs-reserved',
    domainId: 'cost-optimized',
    title: 'Spot vs Reserved vs On-Demand',
    left: { name: 'Spot Instances', points: ['Up to 90% discount', 'Can be reclaimed (2-min warning)', 'Fault-tolerant / interruptible workloads only'] },
    right: { name: 'Reserved / Savings Plans', points: ['40-60% discount', '1 or 3 year commitment', 'Steady-state, predictable workloads'] },
    verdict: 'Spot for workloads that can survive interruption (batch jobs, stateless fleets). Reserved/Savings Plans for workloads you know will run continuously for the long haul. On-Demand remains the default when neither condition is met.',
  },
]

export function getAllTopics() {
  return DOMAINS.flatMap((d) => d.topics.map((t) => ({ ...t, domainId: d.id, domainName: d.name, domainColor: d.color })))
}

export function getTopicCount() {
  return getAllTopics().length
}
