.class final Lru/rci02/assistant/BackupZip$Writer;
.super Ljava/lang/Object;
.source "BackupZip.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lru/rci02/assistant/BackupZip;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x18
    name = "Writer"
.end annotation


# instance fields
.field private entries:I

.field private hasPending:Z

.field private open:Z

.field private pendingHigh:C

.field private final zos:Ljava/util/zip/ZipOutputStream;


# direct methods
.method constructor <init>(Ljava/io/File;)V
    .registers 6
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 58
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 59
    new-instance v0, Ljava/util/zip/ZipOutputStream;

    new-instance v1, Ljava/io/BufferedOutputStream;

    new-instance v2, Ljava/io/FileOutputStream;

    invoke-direct {v2, p1}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V

    const/high16 v3, 0x10000

    invoke-direct {v1, v2, v3}, Ljava/io/BufferedOutputStream;-><init>(Ljava/io/OutputStream;I)V

    invoke-direct {v0, v1}, Ljava/util/zip/ZipOutputStream;-><init>(Ljava/io/OutputStream;)V

    iput-object v0, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    .line 60
    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    const/4 v1, -0x1

    invoke-virtual {v0, v1}, Ljava/util/zip/ZipOutputStream;->setLevel(I)V

    .line 61
    return-void
.end method

.method private flushPending()V
    .registers 4
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 82
    iget-boolean v0, p0, Lru/rci02/assistant/BackupZip$Writer;->hasPending:Z

    if-eqz v0, :cond_1a

    const/4 v0, 0x0

    iput-boolean v0, p0, Lru/rci02/assistant/BackupZip$Writer;->hasPending:Z

    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    iget-char v1, p0, Lru/rci02/assistant/BackupZip$Writer;->pendingHigh:C

    invoke-static {v1}, Ljava/lang/String;->valueOf(C)Ljava/lang/String;

    move-result-object v1

    # getter for: Lru/rci02/assistant/BackupZip;->UTF8:Ljava/nio/charset/Charset;
    invoke-static {}, Lru/rci02/assistant/BackupZip;->access$000()Ljava/nio/charset/Charset;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/util/zip/ZipOutputStream;->write([B)V

    .line 83
    :cond_1a
    return-void
.end method


# virtual methods
.method declared-synchronized abort()V
    .registers 2

    .prologue
    .line 112
    monitor-enter p0

    :try_start_1
    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    invoke-virtual {v0}, Ljava/util/zip/ZipOutputStream;->close()V
    :try_end_6
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_6} :catch_b
    .catchall {:try_start_1 .. :try_end_6} :catchall_8

    :goto_6
    monitor-exit p0

    return-void

    :catchall_8
    move-exception v0

    monitor-exit p0

    throw v0

    :catch_b
    move-exception v0

    goto :goto_6
.end method

.method declared-synchronized addDocs(Ljava/io/File;Ljava/util/List;[ILru/rci02/assistant/BackupZip$Progress;)I
    .registers 14
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/io/File;",
            "Ljava/util/List",
            "<",
            "Ljava/lang/String;",
            ">;[I",
            "Lru/rci02/assistant/BackupZip$Progress;",
            ")I"
        }
    .end annotation

    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    const/4 v0, 0x0

    .line 87
    monitor-enter p0

    :try_start_2
    invoke-direct {p0}, Lru/rci02/assistant/BackupZip$Writer;->flushPending()V

    .line 88
    iget-boolean v1, p0, Lru/rci02/assistant/BackupZip$Writer;->open:Z

    if-eqz v1, :cond_11

    iget-object v1, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    invoke-virtual {v1}, Ljava/util/zip/ZipOutputStream;->closeEntry()V

    const/4 v1, 0x0

    iput-boolean v1, p0, Lru/rci02/assistant/BackupZip$Writer;->open:Z

    .line 89
    :cond_11
    iget-object v1, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    const/4 v2, 0x0

    invoke-virtual {v1, v2}, Ljava/util/zip/ZipOutputStream;->setLevel(I)V

    .line 91
    const/high16 v1, 0x10000

    new-array v3, v1, [B

    .line 92
    invoke-interface {p2}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object v4

    move v1, v0

    move v2, v0

    :goto_21
    invoke-interface {v4}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    if-eqz v0, :cond_c5

    invoke-interface {v4}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/lang/String;

    .line 93
    add-int/lit8 v1, v1, 0x1

    .line 94
    sget-object v5, Lru/rci02/assistant/BackupZip;->DOC_ID:Ljava/util/regex/Pattern;

    invoke-virtual {v5, v0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v5

    invoke-virtual {v5}, Ljava/util/regex/Matcher;->matches()Z

    move-result v5

    if-nez v5, :cond_46

    const/4 v0, 0x0

    aget v5, p3, v0

    add-int/lit8 v5, v5, 0x1

    aput v5, p3, v0
    :try_end_42
    .catchall {:try_start_2 .. :try_end_42} :catchall_43

    goto :goto_21

    .line 87
    :catchall_43
    move-exception v0

    monitor-exit p0

    throw v0

    .line 95
    :cond_46
    :try_start_46
    invoke-static {p1, v0}, Lru/rci02/assistant/BackupZip;->findDoc(Ljava/io/File;Ljava/lang/String;)Ljava/io/File;

    move-result-object v0

    .line 96
    if-nez v0, :cond_54

    const/4 v0, 0x0

    aget v5, p3, v0

    add-int/lit8 v5, v5, 0x1

    aput v5, p3, v0

    goto :goto_21

    .line 97
    :cond_54
    if-eqz p4, :cond_7a

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    const-string v6, "\u0424\u0430\u0439\u043b\u044b \u0434\u043e\u043a\u0443\u043c\u0435\u043d\u0442\u043e\u0432: "

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v5

    invoke-virtual {v5, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v5

    const-string v6, " \u0438\u0437 "

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v5

    invoke-interface {p2}, Ljava/util/List;->size()I

    move-result v6

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v5

    invoke-interface {p4, v5}, Lru/rci02/assistant/BackupZip$Progress;->step(Ljava/lang/String;)V

    .line 98
    :cond_7a
    iget-object v5, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    new-instance v6, Ljava/util/zip/ZipEntry;

    new-instance v7, Ljava/lang/StringBuilder;

    invoke-direct {v7}, Ljava/lang/StringBuilder;-><init>()V

    const-string v8, "docs/"

    invoke-virtual {v7, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v7

    invoke-virtual {v0}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v8

    invoke-virtual {v7, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v7

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v7

    invoke-direct {v6, v7}, Ljava/util/zip/ZipEntry;-><init>(Ljava/lang/String;)V

    invoke-virtual {v5, v6}, Ljava/util/zip/ZipOutputStream;->putNextEntry(Ljava/util/zip/ZipEntry;)V

    .line 99
    new-instance v5, Ljava/io/FileInputStream;

    invoke-direct {v5, v0}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V
    :try_end_a0
    .catchall {:try_start_46 .. :try_end_a0} :catchall_43

    .line 100
    :goto_a0
    :try_start_a0
    invoke-virtual {v5, v3}, Ljava/io/InputStream;->read([B)I

    move-result v0

    if-lez v0, :cond_b2

    iget-object v6, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    const/4 v7, 0x0

    invoke-virtual {v6, v3, v7, v0}, Ljava/util/zip/ZipOutputStream;->write([BII)V
    :try_end_ac
    .catchall {:try_start_a0 .. :try_end_ac} :catchall_ad

    goto :goto_a0

    :catchall_ad
    move-exception v0

    :try_start_ae
    invoke-virtual {v5}, Ljava/io/InputStream;->close()V

    throw v0

    :cond_b2
    invoke-virtual {v5}, Ljava/io/InputStream;->close()V

    .line 101
    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    invoke-virtual {v0}, Ljava/util/zip/ZipOutputStream;->closeEntry()V

    add-int/lit8 v0, v2, 0x1

    iget v2, p0, Lru/rci02/assistant/BackupZip$Writer;->entries:I

    add-int/lit8 v2, v2, 0x1

    iput v2, p0, Lru/rci02/assistant/BackupZip$Writer;->entries:I
    :try_end_c2
    .catchall {:try_start_ae .. :try_end_c2} :catchall_43

    move v2, v0

    .line 102
    goto/16 :goto_21

    .line 103
    :cond_c5
    monitor-exit p0

    return v2
.end method

.method declared-synchronized close()V
    .registers 2
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 107
    monitor-enter p0

    :try_start_1
    invoke-direct {p0}, Lru/rci02/assistant/BackupZip$Writer;->flushPending()V

    .line 108
    iget-boolean v0, p0, Lru/rci02/assistant/BackupZip$Writer;->open:Z

    if-eqz v0, :cond_10

    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    invoke-virtual {v0}, Ljava/util/zip/ZipOutputStream;->closeEntry()V

    const/4 v0, 0x0

    iput-boolean v0, p0, Lru/rci02/assistant/BackupZip$Writer;->open:Z

    .line 109
    :cond_10
    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    invoke-virtual {v0}, Ljava/util/zip/ZipOutputStream;->close()V
    :try_end_15
    .catchall {:try_start_1 .. :try_end_15} :catchall_17

    .line 110
    monitor-exit p0

    return-void

    .line 107
    :catchall_17
    move-exception v0

    monitor-exit p0

    throw v0
.end method

.method declared-synchronized entry(Ljava/lang/String;)V
    .registers 5
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 65
    monitor-enter p0

    :try_start_1
    sget-object v0, Lru/rci02/assistant/BackupZip;->TEXT_ENTRY:Ljava/util/regex/Pattern;

    invoke-virtual {v0, p1}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v0

    invoke-virtual {v0}, Ljava/util/regex/Matcher;->matches()Z

    move-result v0

    if-nez v0, :cond_29

    new-instance v0, Ljava/io/IOException;

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "\u043d\u0435\u0434\u043e\u043f\u0443\u0441\u0442\u0438\u043c\u043e\u0435 \u0438\u043c\u044f \u0437\u0430\u043f\u0438\u0441\u0438: "

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_26
    .catchall {:try_start_1 .. :try_end_26} :catchall_26

    :catchall_26
    move-exception v0

    monitor-exit p0

    throw v0

    .line 66
    :cond_29
    :try_start_29
    invoke-direct {p0}, Lru/rci02/assistant/BackupZip$Writer;->flushPending()V

    .line 67
    iget-boolean v0, p0, Lru/rci02/assistant/BackupZip$Writer;->open:Z

    if-eqz v0, :cond_38

    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    invoke-virtual {v0}, Ljava/util/zip/ZipOutputStream;->closeEntry()V

    const/4 v0, 0x0

    iput-boolean v0, p0, Lru/rci02/assistant/BackupZip$Writer;->open:Z

    .line 68
    :cond_38
    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    const/4 v1, -0x1

    invoke-virtual {v0, v1}, Ljava/util/zip/ZipOutputStream;->setLevel(I)V

    .line 69
    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    new-instance v1, Ljava/util/zip/ZipEntry;

    invoke-direct {v1, p1}, Ljava/util/zip/ZipEntry;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Ljava/util/zip/ZipOutputStream;->putNextEntry(Ljava/util/zip/ZipEntry;)V

    const/4 v0, 0x1

    iput-boolean v0, p0, Lru/rci02/assistant/BackupZip$Writer;->open:Z

    iget v0, p0, Lru/rci02/assistant/BackupZip$Writer;->entries:I

    add-int/lit8 v0, v0, 0x1

    iput v0, p0, Lru/rci02/assistant/BackupZip$Writer;->entries:I
    :try_end_51
    .catchall {:try_start_29 .. :try_end_51} :catchall_26

    .line 70
    monitor-exit p0

    return-void
.end method

.method declared-synchronized write(Ljava/lang/String;)V
    .registers 5
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 74
    monitor-enter p0

    :try_start_1
    iget-boolean v0, p0, Lru/rci02/assistant/BackupZip$Writer;->open:Z

    if-nez v0, :cond_10

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u0437\u0430\u043f\u0438\u0441\u044c \u043d\u0435 \u043d\u0430\u0447\u0430\u0442\u0430"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_d
    .catchall {:try_start_1 .. :try_end_d} :catchall_d

    :catchall_d
    move-exception v0

    monitor-exit p0

    throw v0

    .line 75
    :cond_10
    :try_start_10
    iget-boolean v0, p0, Lru/rci02/assistant/BackupZip$Writer;->hasPending:Z

    if-eqz v0, :cond_5d

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    iget-char v1, p0, Lru/rci02/assistant/BackupZip$Writer;->pendingHigh:C

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    const/4 v1, 0x0

    iput-boolean v1, p0, Lru/rci02/assistant/BackupZip$Writer;->hasPending:Z

    .line 76
    :goto_2a
    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v1

    .line 77
    if-lez v1, :cond_4e

    add-int/lit8 v2, v1, -0x1

    invoke-virtual {v0, v2}, Ljava/lang/String;->charAt(I)C

    move-result v2

    invoke-static {v2}, Ljava/lang/Character;->isHighSurrogate(C)Z

    move-result v2

    if-eqz v2, :cond_4e

    add-int/lit8 v2, v1, -0x1

    invoke-virtual {v0, v2}, Ljava/lang/String;->charAt(I)C

    move-result v2

    iput-char v2, p0, Lru/rci02/assistant/BackupZip$Writer;->pendingHigh:C

    const/4 v2, 0x1

    iput-boolean v2, p0, Lru/rci02/assistant/BackupZip$Writer;->hasPending:Z

    const/4 v2, 0x0

    add-int/lit8 v1, v1, -0x1

    invoke-virtual {v0, v2, v1}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v0

    .line 78
    :cond_4e
    iget-object v1, p0, Lru/rci02/assistant/BackupZip$Writer;->zos:Ljava/util/zip/ZipOutputStream;

    # getter for: Lru/rci02/assistant/BackupZip;->UTF8:Ljava/nio/charset/Charset;
    invoke-static {}, Lru/rci02/assistant/BackupZip;->access$000()Ljava/nio/charset/Charset;

    move-result-object v2

    invoke-virtual {v0, v2}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v0

    invoke-virtual {v1, v0}, Ljava/util/zip/ZipOutputStream;->write([B)V
    :try_end_5b
    .catchall {:try_start_10 .. :try_end_5b} :catchall_d

    .line 79
    monitor-exit p0

    return-void

    :cond_5d
    move-object v0, p1

    goto :goto_2a
.end method
