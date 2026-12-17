.class final Lru/rci02/assistant/BackupZip$Reader_;
.super Ljava/lang/Object;
.source "BackupZip.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lru/rci02/assistant/BackupZip;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x18
    name = "Reader_"
.end annotation


# instance fields
.field private cur:Ljava/io/Reader;

.field private final zf:Ljava/util/zip/ZipFile;


# direct methods
.method constructor <init>(Ljava/io/File;)V
    .registers 3
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 121
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    new-instance v0, Ljava/util/zip/ZipFile;

    invoke-direct {v0, p1}, Ljava/util/zip/ZipFile;-><init>(Ljava/io/File;)V

    iput-object v0, p0, Lru/rci02/assistant/BackupZip$Reader_;->zf:Ljava/util/zip/ZipFile;

    return-void
.end method

.method private closeCur()V
    .registers 2

    .prologue
    .line 160
    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Reader_;->cur:Ljava/io/Reader;

    if-eqz v0, :cond_c

    :try_start_4
    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Reader_;->cur:Ljava/io/Reader;

    invoke-virtual {v0}, Ljava/io/Reader;->close()V
    :try_end_9
    .catch Ljava/io/IOException; {:try_start_4 .. :try_end_9} :catch_d

    :goto_9
    const/4 v0, 0x0

    iput-object v0, p0, Lru/rci02/assistant/BackupZip$Reader_;->cur:Ljava/io/Reader;

    :cond_c
    return-void

    :catch_d
    move-exception v0

    goto :goto_9
.end method


# virtual methods
.method declared-synchronized close()V
    .registers 2

    .prologue
    .line 203
    monitor-enter p0

    :try_start_1
    invoke-direct {p0}, Lru/rci02/assistant/BackupZip$Reader_;->closeCur()V
    :try_end_4
    .catchall {:try_start_1 .. :try_end_4} :catchall_b

    :try_start_4
    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Reader_;->zf:Ljava/util/zip/ZipFile;

    invoke-virtual {v0}, Ljava/util/zip/ZipFile;->close()V
    :try_end_9
    .catch Ljava/io/IOException; {:try_start_4 .. :try_end_9} :catch_e
    .catchall {:try_start_4 .. :try_end_9} :catchall_b

    :goto_9
    monitor-exit p0

    return-void

    :catchall_b
    move-exception v0

    monitor-exit p0

    throw v0

    :catch_e
    move-exception v0

    goto :goto_9
.end method

.method extractDocs(Ljava/io/File;Z[ILru/rci02/assistant/BackupZip$Progress;)I
    .registers 22
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 167
    invoke-virtual/range {p1 .. p1}, Ljava/io/File;->isDirectory()Z

    move-result v2

    if-nez v2, :cond_14

    invoke-virtual/range {p1 .. p1}, Ljava/io/File;->mkdirs()Z

    move-result v2

    if-nez v2, :cond_14

    new-instance v2, Ljava/io/IOException;

    const-string v3, "\u043d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0441\u043e\u0437\u0434\u0430\u0442\u044c \u043a\u0430\u0442\u0430\u043b\u043e\u0433 \u0445\u0440\u0430\u043d\u0438\u043b\u0438\u0449\u0430"

    invoke-direct {v2, v3}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v2

    .line 168
    :cond_14
    const/4 v2, 0x0

    .line 169
    move-object/from16 v0, p0

    iget-object v3, v0, Lru/rci02/assistant/BackupZip$Reader_;->zf:Ljava/util/zip/ZipFile;

    invoke-virtual {v3}, Ljava/util/zip/ZipFile;->entries()Ljava/util/Enumeration;

    move-result-object v4

    move v3, v2

    .line 170
    :cond_1e
    :goto_1e
    invoke-interface {v4}, Ljava/util/Enumeration;->hasMoreElements()Z

    move-result v2

    if-eqz v2, :cond_3e

    sget-object v5, Lru/rci02/assistant/BackupZip;->DOC_ENTRY:Ljava/util/regex/Pattern;

    invoke-interface {v4}, Ljava/util/Enumeration;->nextElement()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/util/zip/ZipEntry;

    invoke-virtual {v2}, Ljava/util/zip/ZipEntry;->getName()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v5, v2}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v2

    invoke-virtual {v2}, Ljava/util/regex/Matcher;->matches()Z

    move-result v2

    if-eqz v2, :cond_1e

    add-int/lit8 v2, v3, 0x1

    move v3, v2

    goto :goto_1e

    .line 171
    :cond_3e
    const/4 v2, 0x0

    .line 172
    move-object/from16 v0, p0

    iget-object v4, v0, Lru/rci02/assistant/BackupZip$Reader_;->zf:Ljava/util/zip/ZipFile;

    invoke-virtual {v4}, Ljava/util/zip/ZipFile;->entries()Ljava/util/Enumeration;

    move-result-object v5

    .line 173
    const/high16 v4, 0x10000

    new-array v8, v4, [B

    move v4, v2

    .line 174
    :cond_4c
    :goto_4c
    invoke-interface {v5}, Ljava/util/Enumeration;->hasMoreElements()Z

    move-result v2

    if-eqz v2, :cond_17c

    .line 175
    invoke-interface {v5}, Ljava/util/Enumeration;->nextElement()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/util/zip/ZipEntry;

    .line 176
    sget-object v6, Lru/rci02/assistant/BackupZip;->DOC_ENTRY:Ljava/util/regex/Pattern;

    invoke-virtual {v2}, Ljava/util/zip/ZipEntry;->getName()Ljava/lang/String;

    move-result-object v7

    invoke-virtual {v6, v7}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v6

    .line 177
    invoke-virtual {v6}, Ljava/util/regex/Matcher;->matches()Z

    move-result v7

    if-eqz v7, :cond_4c

    .line 178
    add-int/lit8 v4, v4, 0x1

    .line 179
    const/4 v7, 0x1

    invoke-virtual {v6, v7}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v9

    .line 180
    if-eqz p4, :cond_93

    new-instance v6, Ljava/lang/StringBuilder;

    invoke-direct {v6}, Ljava/lang/StringBuilder;-><init>()V

    const-string v7, "\u0424\u0430\u0439\u043b\u044b \u0434\u043e\u043a\u0443\u043c\u0435\u043d\u0442\u043e\u0432: "

    invoke-virtual {v6, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v6

    const-string v7, " \u0438\u0437 "

    invoke-virtual {v6, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    move-object/from16 v0, p4

    invoke-interface {v0, v6}, Lru/rci02/assistant/BackupZip$Progress;->step(Ljava/lang/String;)V

    .line 181
    :cond_93
    if-nez p2, :cond_a5

    move-object/from16 v0, p1

    invoke-static {v0, v9}, Lru/rci02/assistant/BackupZip;->findDoc(Ljava/io/File;Ljava/lang/String;)Ljava/io/File;

    move-result-object v6

    if-eqz v6, :cond_a5

    const/4 v2, 0x1

    aget v6, p3, v2

    add-int/lit8 v6, v6, 0x1

    aput v6, p3, v2

    goto :goto_4c

    .line 182
    :cond_a5
    new-instance v10, Ljava/io/File;

    new-instance v6, Ljava/lang/StringBuilder;

    invoke-direct {v6}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v6, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    const-string v7, ".tmp"

    invoke-virtual {v6, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    move-object/from16 v0, p1

    invoke-direct {v10, v0, v6}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 183
    move-object/from16 v0, p0

    iget-object v6, v0, Lru/rci02/assistant/BackupZip$Reader_;->zf:Ljava/util/zip/ZipFile;

    invoke-virtual {v6, v2}, Ljava/util/zip/ZipFile;->getInputStream(Ljava/util/zip/ZipEntry;)Ljava/io/InputStream;

    move-result-object v11

    .line 184
    const/16 v2, 0x8

    new-array v12, v2, [B

    const/4 v2, 0x0

    const-wide/16 v6, 0x0

    .line 185
    new-instance v13, Ljava/io/FileOutputStream;

    invoke-direct {v13, v10}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V

    .line 188
    :goto_d3
    :try_start_d3
    invoke-virtual {v11, v8}, Ljava/io/InputStream;->read([B)I

    move-result v14

    if-lez v14, :cond_f2

    .line 189
    const/16 v15, 0x8

    if-ge v2, v15, :cond_eb

    rsub-int/lit8 v15, v2, 0x8

    invoke-static {v15, v14}, Ljava/lang/Math;->min(II)I

    move-result v15

    const/16 v16, 0x0

    move/from16 v0, v16

    invoke-static {v8, v0, v12, v2, v15}, Ljava/lang/System;->arraycopy(Ljava/lang/Object;ILjava/lang/Object;II)V

    add-int/2addr v2, v15

    .line 190
    :cond_eb
    const/4 v15, 0x0

    invoke-virtual {v13, v8, v15, v14}, Ljava/io/OutputStream;->write([BII)V
    :try_end_ef
    .catchall {:try_start_d3 .. :try_end_ef} :catchall_110

    int-to-long v14, v14

    add-long/2addr v6, v14

    goto :goto_d3

    .line 192
    :cond_f2
    :try_start_f2
    invoke-virtual {v13}, Ljava/io/OutputStream;->close()V
    :try_end_f5
    .catch Ljava/io/IOException; {:try_start_f2 .. :try_end_f5} :catch_180

    :goto_f5
    invoke-virtual {v11}, Ljava/io/InputStream;->close()V

    .line 193
    invoke-static {v12, v2}, Lru/rci02/assistant/BackupZip;->sniff([BI)Ljava/lang/String;

    move-result-object v11

    .line 194
    if-eqz v11, :cond_104

    const-wide/16 v12, 0x0

    cmp-long v2, v6, v12

    if-nez v2, :cond_118

    :cond_104
    invoke-virtual {v10}, Ljava/io/File;->delete()Z

    const/4 v2, 0x2

    aget v6, p3, v2

    add-int/lit8 v6, v6, 0x1

    aput v6, p3, v2

    goto/16 :goto_4c

    .line 192
    :catchall_110
    move-exception v2

    :try_start_111
    invoke-virtual {v13}, Ljava/io/OutputStream;->close()V
    :try_end_114
    .catch Ljava/io/IOException; {:try_start_111 .. :try_end_114} :catch_183

    :goto_114
    invoke-virtual {v11}, Ljava/io/InputStream;->close()V

    throw v2

    .line 195
    :cond_118
    sget-object v6, Lru/rci02/assistant/BackupZip;->EXTS:[Ljava/lang/String;

    array-length v7, v6

    const/4 v2, 0x0

    :goto_11c
    if-ge v2, v7, :cond_144

    aget-object v12, v6, v2

    new-instance v13, Ljava/io/File;

    new-instance v14, Ljava/lang/StringBuilder;

    invoke-direct {v14}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v14, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v14

    const-string v15, "."

    invoke-virtual {v14, v15}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v14

    invoke-virtual {v14, v12}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v12

    invoke-virtual {v12}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v12

    move-object/from16 v0, p1

    invoke-direct {v13, v0, v12}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v13}, Ljava/io/File;->delete()Z

    add-int/lit8 v2, v2, 0x1

    goto :goto_11c

    .line 196
    :cond_144
    new-instance v2, Ljava/io/File;

    new-instance v6, Ljava/lang/StringBuilder;

    invoke-direct {v6}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v6, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    const-string v7, "."

    invoke-virtual {v6, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    move-object/from16 v0, p1

    invoke-direct {v2, v0, v6}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 197
    invoke-virtual {v10, v2}, Ljava/io/File;->renameTo(Ljava/io/File;)Z

    move-result v2

    if-nez v2, :cond_173

    invoke-virtual {v10}, Ljava/io/File;->delete()Z

    new-instance v2, Ljava/io/IOException;

    const-string v3, "\u043d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0441\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c \u0444\u0430\u0439\u043b \u0434\u043e\u043a\u0443\u043c\u0435\u043d\u0442\u0430"

    invoke-direct {v2, v3}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v2

    .line 198
    :cond_173
    const/4 v2, 0x0

    aget v6, p3, v2

    add-int/lit8 v6, v6, 0x1

    aput v6, p3, v2

    goto/16 :goto_4c

    .line 200
    :cond_17c
    const/4 v2, 0x0

    aget v2, p3, v2

    return v2

    .line 192
    :catch_180
    move-exception v13

    goto/16 :goto_f5

    :catch_183
    move-exception v3

    goto :goto_114
.end method

.method has(Ljava/lang/String;)Z
    .registers 3

    .prologue
    .line 123
    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Reader_;->zf:Ljava/util/zip/ZipFile;

    invoke-virtual {v0, p1}, Ljava/util/zip/ZipFile;->getEntry(Ljava/lang/String;)Ljava/util/zip/ZipEntry;

    move-result-object v0

    if-eqz v0, :cond_a

    const/4 v0, 0x1

    :goto_9
    return v0

    :cond_a
    const/4 v0, 0x0

    goto :goto_9
.end method

.method declared-synchronized open(Ljava/lang/String;)Z
    .registers 6
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 141
    monitor-enter p0

    :try_start_1
    invoke-direct {p0}, Lru/rci02/assistant/BackupZip$Reader_;->closeCur()V

    .line 142
    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Reader_;->zf:Ljava/util/zip/ZipFile;

    invoke-virtual {v0, p1}, Ljava/util/zip/ZipFile;->getEntry(Ljava/lang/String;)Ljava/util/zip/ZipEntry;

    move-result-object v0

    .line 143
    if-eqz v0, :cond_18

    sget-object v1, Lru/rci02/assistant/BackupZip;->TEXT_ENTRY:Ljava/util/regex/Pattern;

    invoke-virtual {v1, p1}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v1

    invoke-virtual {v1}, Ljava/util/regex/Matcher;->matches()Z
    :try_end_15
    .catchall {:try_start_1 .. :try_end_15} :catchall_35

    move-result v1

    if-nez v1, :cond_1b

    :cond_18
    const/4 v0, 0x0

    .line 145
    :goto_19
    monitor-exit p0

    return v0

    .line 144
    :cond_1b
    :try_start_1b
    new-instance v1, Ljava/io/InputStreamReader;

    new-instance v2, Ljava/io/BufferedInputStream;

    iget-object v3, p0, Lru/rci02/assistant/BackupZip$Reader_;->zf:Ljava/util/zip/ZipFile;

    invoke-virtual {v3, v0}, Ljava/util/zip/ZipFile;->getInputStream(Ljava/util/zip/ZipEntry;)Ljava/io/InputStream;

    move-result-object v0

    const/high16 v3, 0x10000

    invoke-direct {v2, v0, v3}, Ljava/io/BufferedInputStream;-><init>(Ljava/io/InputStream;I)V

    # getter for: Lru/rci02/assistant/BackupZip;->UTF8:Ljava/nio/charset/Charset;
    invoke-static {}, Lru/rci02/assistant/BackupZip;->access$000()Ljava/nio/charset/Charset;

    move-result-object v0

    invoke-direct {v1, v2, v0}, Ljava/io/InputStreamReader;-><init>(Ljava/io/InputStream;Ljava/nio/charset/Charset;)V

    iput-object v1, p0, Lru/rci02/assistant/BackupZip$Reader_;->cur:Ljava/io/Reader;
    :try_end_33
    .catchall {:try_start_1b .. :try_end_33} :catchall_35

    .line 145
    const/4 v0, 0x1

    goto :goto_19

    .line 141
    :catchall_35
    move-exception v0

    monitor-exit p0

    throw v0
.end method

.method declared-synchronized read(I)Ljava/lang/String;
    .registers 8
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    const/4 v0, 0x0

    .line 150
    monitor-enter p0

    :try_start_2
    iget-object v1, p0, Lru/rci02/assistant/BackupZip$Reader_;->cur:Ljava/io/Reader;

    if-nez v1, :cond_a

    const-string v0, ""
    :try_end_8
    .catchall {:try_start_2 .. :try_end_8} :catchall_4a

    .line 157
    :goto_8
    monitor-exit p0

    return-object v0

    .line 151
    :cond_a
    :try_start_a
    new-array v2, p1, [C

    move v1, v0

    .line 153
    :goto_d
    if-ge v1, p1, :cond_1c

    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Reader_;->cur:Ljava/io/Reader;

    sub-int v3, p1, v1

    invoke-virtual {v0, v2, v1, v3}, Ljava/io/Reader;->read([CII)I

    move-result v0

    if-lez v0, :cond_1c

    add-int/2addr v0, v1

    move v1, v0

    goto :goto_d

    .line 154
    :cond_1c
    if-nez v1, :cond_24

    invoke-direct {p0}, Lru/rci02/assistant/BackupZip$Reader_;->closeCur()V

    const-string v0, ""

    goto :goto_8

    .line 156
    :cond_24
    if-ne v1, p1, :cond_4d

    add-int/lit8 v0, v1, -0x1

    aget-char v0, v2, v0

    invoke-static {v0}, Ljava/lang/Character;->isHighSurrogate(C)Z

    move-result v0

    if-eqz v0, :cond_4d

    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Reader_;->cur:Ljava/io/Reader;

    invoke-virtual {v0}, Ljava/io/Reader;->read()I

    move-result v0

    if-ltz v0, :cond_4d

    add-int/lit8 v3, v1, 0x1

    new-array v3, v3, [C

    const/4 v4, 0x0

    const/4 v5, 0x0

    invoke-static {v2, v4, v3, v5, v1}, Ljava/lang/System;->arraycopy(Ljava/lang/Object;ILjava/lang/Object;II)V

    int-to-char v0, v0

    aput-char v0, v3, v1

    new-instance v0, Ljava/lang/String;

    invoke-direct {v0, v3}, Ljava/lang/String;-><init>([C)V
    :try_end_49
    .catchall {:try_start_a .. :try_end_49} :catchall_4a

    goto :goto_8

    .line 150
    :catchall_4a
    move-exception v0

    monitor-exit p0

    throw v0

    .line 157
    :cond_4d
    :try_start_4d
    new-instance v0, Ljava/lang/String;

    const/4 v3, 0x0

    invoke-direct {v0, v2, v3, v1}, Ljava/lang/String;-><init>([CII)V
    :try_end_53
    .catchall {:try_start_4d .. :try_end_53} :catchall_4a

    goto :goto_8
.end method

.method text(Ljava/lang/String;I)Ljava/lang/String;
    .registers 9
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 127
    iget-object v0, p0, Lru/rci02/assistant/BackupZip$Reader_;->zf:Ljava/util/zip/ZipFile;

    invoke-virtual {v0, p1}, Ljava/util/zip/ZipFile;->getEntry(Ljava/lang/String;)Ljava/util/zip/ZipEntry;

    move-result-object v0

    .line 128
    if-eqz v0, :cond_14

    sget-object v1, Lru/rci02/assistant/BackupZip;->TEXT_ENTRY:Ljava/util/regex/Pattern;

    invoke-virtual {v1, p1}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v1

    invoke-virtual {v1}, Ljava/util/regex/Matcher;->matches()Z

    move-result v1

    if-nez v1, :cond_16

    :cond_14
    const/4 v0, 0x0

    .line 135
    :goto_15
    return-object v0

    .line 129
    :cond_16
    invoke-virtual {v0}, Ljava/util/zip/ZipEntry;->getSize()J

    move-result-wide v2

    int-to-long v4, p2

    cmp-long v1, v2, v4

    if-lez v1, :cond_38

    new-instance v0, Ljava/io/IOException;

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "\u0437\u0430\u043f\u0438\u0441\u044c \u0441\u043b\u0438\u0448\u043a\u043e\u043c \u0432\u0435\u043b\u0438\u043a\u0430: "

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 130
    :cond_38
    iget-object v1, p0, Lru/rci02/assistant/BackupZip$Reader_;->zf:Ljava/util/zip/ZipFile;

    invoke-virtual {v1, v0}, Ljava/util/zip/ZipFile;->getInputStream(Ljava/util/zip/ZipEntry;)Ljava/io/InputStream;

    move-result-object v1

    .line 132
    :try_start_3e
    new-instance v2, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v2}, Ljava/io/ByteArrayOutputStream;-><init>()V

    .line 133
    const/16 v0, 0x4000

    new-array v0, v0, [B

    .line 134
    :cond_47
    invoke-virtual {v1, v0}, Ljava/io/InputStream;->read([B)I

    move-result v3

    if-lez v3, :cond_75

    const/4 v4, 0x0

    invoke-virtual {v2, v0, v4, v3}, Ljava/io/ByteArrayOutputStream;->write([BII)V

    invoke-virtual {v2}, Ljava/io/ByteArrayOutputStream;->size()I

    move-result v3

    if-le v3, p2, :cond_47

    new-instance v0, Ljava/io/IOException;

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u0437\u0430\u043f\u0438\u0441\u044c \u0441\u043b\u0438\u0448\u043a\u043e\u043c \u0432\u0435\u043b\u0438\u043a\u0430: "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-direct {v0, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_70
    .catchall {:try_start_3e .. :try_end_70} :catchall_70

    .line 136
    :catchall_70
    move-exception v0

    invoke-virtual {v1}, Ljava/io/InputStream;->close()V

    throw v0

    .line 135
    :cond_75
    :try_start_75
    new-instance v0, Ljava/lang/String;

    invoke-virtual {v2}, Ljava/io/ByteArrayOutputStream;->toByteArray()[B

    move-result-object v2

    # getter for: Lru/rci02/assistant/BackupZip;->UTF8:Ljava/nio/charset/Charset;
    invoke-static {}, Lru/rci02/assistant/BackupZip;->access$000()Ljava/nio/charset/Charset;

    move-result-object v3

    invoke-direct {v0, v2, v3}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V
    :try_end_82
    .catchall {:try_start_75 .. :try_end_82} :catchall_70

    .line 136
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V

    goto :goto_15
.end method
