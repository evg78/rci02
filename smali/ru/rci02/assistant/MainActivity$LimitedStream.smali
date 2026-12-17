.class final Lru/rci02/assistant/MainActivity$LimitedStream;
.super Ljava/io/InputStream;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lru/rci02/assistant/MainActivity;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x1a
    name = "LimitedStream"
.end annotation


# instance fields
.field private final in:Ljava/io/InputStream;

.field private left:J


# direct methods
.method constructor <init>(Ljava/io/InputStream;J)V
    .registers 4

    .prologue
    .line 264
    invoke-direct {p0}, Ljava/io/InputStream;-><init>()V

    iput-object p1, p0, Lru/rci02/assistant/MainActivity$LimitedStream;->in:Ljava/io/InputStream;

    iput-wide p2, p0, Lru/rci02/assistant/MainActivity$LimitedStream;->left:J

    return-void
.end method


# virtual methods
.method public close()V
    .registers 2
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 272
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$LimitedStream;->in:Ljava/io/InputStream;

    invoke-virtual {v0}, Ljava/io/InputStream;->close()V

    return-void
.end method

.method public read()I
    .registers 7
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 265
    iget-wide v0, p0, Lru/rci02/assistant/MainActivity$LimitedStream;->left:J

    const-wide/16 v2, 0x0

    cmp-long v0, v0, v2

    if-gtz v0, :cond_a

    const/4 v0, -0x1

    :cond_9
    :goto_9
    return v0

    :cond_a
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$LimitedStream;->in:Ljava/io/InputStream;

    invoke-virtual {v0}, Ljava/io/InputStream;->read()I

    move-result v0

    if-ltz v0, :cond_9

    iget-wide v2, p0, Lru/rci02/assistant/MainActivity$LimitedStream;->left:J

    const-wide/16 v4, 0x1

    sub-long/2addr v2, v4

    iput-wide v2, p0, Lru/rci02/assistant/MainActivity$LimitedStream;->left:J

    goto :goto_9
.end method

.method public read([BII)I
    .registers 10
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 267
    iget-wide v0, p0, Lru/rci02/assistant/MainActivity$LimitedStream;->left:J

    const-wide/16 v2, 0x0

    cmp-long v0, v0, v2

    if-gtz v0, :cond_a

    const/4 v0, -0x1

    .line 270
    :cond_9
    :goto_9
    return v0

    .line 268
    :cond_a
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$LimitedStream;->in:Ljava/io/InputStream;

    int-to-long v2, p3

    iget-wide v4, p0, Lru/rci02/assistant/MainActivity$LimitedStream;->left:J

    invoke-static {v2, v3, v4, v5}, Ljava/lang/Math;->min(JJ)J

    move-result-wide v2

    long-to-int v1, v2

    invoke-virtual {v0, p1, p2, v1}, Ljava/io/InputStream;->read([BII)I

    move-result v0

    .line 269
    if-lez v0, :cond_9

    iget-wide v2, p0, Lru/rci02/assistant/MainActivity$LimitedStream;->left:J

    int-to-long v4, v0

    sub-long/2addr v2, v4

    iput-wide v2, p0, Lru/rci02/assistant/MainActivity$LimitedStream;->left:J

    goto :goto_9
.end method
