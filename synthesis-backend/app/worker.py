from redis import Redis
from rq import Worker, Queue
from app.config import settings

listen = ['default']

if __name__ == '__main__':
    conn = Redis.from_url(settings.REDIS_URL)
    # Use the connection argument in Worker constructor instead of Connection context manager
    # if Connection is not available or deprecated.
    # However, the standard pattern is usually:
    # with Connection(conn):
    #    worker = Worker(map(Queue, listen))
    #    worker.work()
    
    # Alternatively, without the context manager if it's causing issues in newer versions:
    worker = Worker(list(map(Queue, listen)), connection=conn)
    worker.work()
