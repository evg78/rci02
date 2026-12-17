.class final Lru/rci02/assistant/BackupZip;
.super Ljava/lang/Object;
.source "BackupZip.java"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lru/rci02/assistant/BackupZip$Reader_;,
        Lru/rci02/assistant/BackupZip$Writer;,
        Lru/rci02/assistant/BackupZip$Progress;
    }
.end annotation


# static fields
.field static final DOC_ENTRY:Ljava/util/regex/Pattern;

.field static final DOC_ID:Ljava/util/regex/Pattern;

.field static final EXTS:[Ljava/lang/String;

.field static final TEXT_ENTRY:Ljava/util/regex/Pattern;

.field private static final UTF8:Ljava/nio/charset/Charset;


# direct methods
.method static constructor <clinit>()V
    .registers 3

    .prologue
    .line 29
    const-string v0, "UTF-8"

    invoke-static {v0}, Ljava/nio/charset/Charset;->forName(Ljava/lang/String;)Ljava/nio/charset/Charset;

    move-result-object v0

    sput-object v0, Lru/rci02/assistant/BackupZip;->UTF8:Ljava/nio/charset/Charset;

    .line 30
    const-string v0, "^(manifest\\.json|keys\\.enc|db/[a-z]{2,12}\\.json)$"

    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lru/rci02/assistant/BackupZip;->TEXT_ENTRY:Ljava/util/regex/Pattern;

    .line 31
    const-string v0, "^[A-Za-z0-9]{6,40}$"

    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lru/rci02/assistant/BackupZip;->DOC_ID:Ljava/util/regex/Pattern;

    .line 32
    const-string v0, "^docs/([A-Za-z0-9]{6,40})\\.(pdf|jpg|png)$"

    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lru/rci02/assistant/BackupZip;->DOC_ENTRY:Ljava/util/regex/Pattern;

    .line 33
    const/4 v0, 0x3

    new-array v0, v0, [Ljava/lang/String;

    const/4 v1, 0x0

    const-string v2, "pdf"

    aput-object v2, v0, v1

    const/4 v1, 0x1

    const-string v2, "jpg"

    aput-object v2, v0, v1

    const/4 v1, 0x2

    const-string v2, "png"

    aput-object v2, v0, v1

    sput-object v0, Lru/rci02/assistant/BackupZip;->EXTS:[Ljava/lang/String;

    return-void
.end method

.method constructor <init>()V
    .registers 1

    .prologue
    .line 28
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method static synthetic access$000()Ljava/nio/charset/Charset;
    .registers 1

    .prologue
    .line 28
    sget-object v0, Lru/rci02/assistant/BackupZip;->UTF8:Ljava/nio/charset/Charset;

    return-object v0
.end method

.method static findDoc(Ljava/io/File;Ljava/lang/String;)Ljava/io/File;
    .registers 9

    .prologue
    .line 46
    sget-object v2, Lru/rci02/assistant/BackupZip;->EXTS:[Ljava/lang/String;

    array-length v3, v2

    const/4 v0, 0x0

    move v1, v0

    :goto_5
    if-ge v1, v3, :cond_30

    aget-object v4, v2, v1

    new-instance v0, Ljava/io/File;

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v5, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v5

    const-string v6, "."

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v5

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-direct {v0, p0, v4}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->isFile()Z

    move-result v4

    if-eqz v4, :cond_2c

    .line 47
    :goto_2b
    return-object v0

    .line 46
    :cond_2c
    add-int/lit8 v0, v1, 0x1

    move v1, v0

    goto :goto_5

    .line 47
    :cond_30
    const/4 v0, 0x0

    goto :goto_2b
.end method

.method static sniff([BI)Ljava/lang/String;
    .registers 9

    .prologue
    const/4 v6, 0x4

    const/4 v5, 0x3

    const/4 v4, 0x2

    const/4 v3, 0x1

    const/4 v2, 0x0

    .line 39
    if-lt p1, v6, :cond_22

    aget-byte v0, p0, v2

    const/16 v1, 0x25

    if-ne v0, v1, :cond_22

    aget-byte v0, p0, v3

    const/16 v1, 0x50

    if-ne v0, v1, :cond_22

    aget-byte v0, p0, v4

    const/16 v1, 0x44

    if-ne v0, v1, :cond_22

    aget-byte v0, p0, v5

    const/16 v1, 0x46

    if-ne v0, v1, :cond_22

    const-string v0, "pdf"

    .line 42
    :goto_21
    return-object v0

    .line 40
    :cond_22
    if-lt p1, v5, :cond_3f

    aget-byte v0, p0, v2

    and-int/lit16 v0, v0, 0xff

    const/16 v1, 0xff

    if-ne v0, v1, :cond_3f

    aget-byte v0, p0, v3

    and-int/lit16 v0, v0, 0xff

    const/16 v1, 0xd8

    if-ne v0, v1, :cond_3f

    aget-byte v0, p0, v4

    and-int/lit16 v0, v0, 0xff

    const/16 v1, 0xff

    if-ne v0, v1, :cond_3f

    const-string v0, "jpg"

    goto :goto_21

    .line 41
    :cond_3f
    if-lt p1, v6, :cond_5e

    aget-byte v0, p0, v2

    and-int/lit16 v0, v0, 0xff

    const/16 v1, 0x89

    if-ne v0, v1, :cond_5e

    aget-byte v0, p0, v3

    const/16 v1, 0x50

    if-ne v0, v1, :cond_5e

    aget-byte v0, p0, v4

    const/16 v1, 0x4e

    if-ne v0, v1, :cond_5e

    aget-byte v0, p0, v5

    const/16 v1, 0x47

    if-ne v0, v1, :cond_5e

    const-string v0, "png"

    goto :goto_21

    .line 42
    :cond_5e
    const/4 v0, 0x0

    goto :goto_21
.end method
