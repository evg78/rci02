.class public Lru/rci02/assistant/MainActivity;
.super Landroid/app/Activity;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lru/rci02/assistant/MainActivity$SelWebView;,
        Lru/rci02/assistant/MainActivity$Bridge;,
        Lru/rci02/assistant/MainActivity$LimitedStream;
    }
.end annotation


# static fields
.field private static final API_HOSTS:[Ljava/lang/String;

.field private static final HOST:Ljava/lang/String; = "app.local"

.field private static final MIME_OK:[Ljava/lang/String;

.field private static final PREFS:Ljava/lang/String; = "rci02_prefs"

.field private static final REQ_BK_PICK:I = 0x3ed

.field private static final REQ_BK_SAVE:I = 0x3ec

.field private static final REQ_CAM:I = 0x3ef

.field private static final REQ_FOLDER:I = 0x3ea

.field private static final REQ_PHOTO:I = 0x3f0

.field private static final REQ_PICK:I = 0x3e9

.field private static final REQ_SAVE:I = 0x3eb

.field private static final REQ_SPEECH:I = 0x3f1

.field private static final REQ_TEXT:I = 0x3ee

.field private static final START_URL:Ljava/lang/String; = "https://app.local/index.html"

.field private static final URL_DOMAINS:[Ljava/lang/String;

.field private static final UTF8:Ljava/nio/charset/Charset;


# instance fields
.field private final bgCount:Ljava/util/concurrent/atomic/AtomicInteger;

.field private bkFile:Ljava/io/File;

.field private bkIn:Ljava/io/File;

.field private bkPickReq:Ljava/lang/String;

.field private bkSaveName:Ljava/lang/String;

.field private bkSaveReq:Ljava/lang/String;

.field private bkr:Lru/rci02/assistant/BackupZip$Reader_;

.field private bkw:Lru/rci02/assistant/BackupZip$Writer;

.field private final calls:Ljava/util/Map;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Ljava/util/Map",
            "<",
            "Ljava/lang/String;",
            "Ljava/net/HttpURLConnection;",
            ">;"
        }
    .end annotation
.end field

.field private camReq:Ljava/lang/String;

.field private final io:Ljava/util/concurrent/ExecutorService;

.field private volatile notifAsked:Z

.field private pendingSave:[B

.field private pendingSaveReq:Ljava/lang/String;

.field private volatile resumed:Z

.field private secure:Lru/rci02/assistant/SecureStore;

.field private volatile sharedText:Ljava/lang/String;

.field private speechReq:Ljava/lang/String;

.field private textReq:Ljava/lang/String;

.field private tts:Landroid/speech/tts/TextToSpeech;

.field private ttsFailed:Z

.field private ttsLastId:Ljava/lang/String;

.field private ttsPendingLang:Ljava/lang/String;

.field private ttsPendingText:Ljava/lang/String;

.field private ttsReady:Z

.field private final ttsSeq:Ljava/util/concurrent/atomic/AtomicInteger;

.field private web:Lru/rci02/assistant/MainActivity$SelWebView;


# direct methods
.method static constructor <clinit>()V
    .registers 8

    .prologue
    const/4 v7, 0x4

    const/4 v6, 0x3

    const/4 v5, 0x2

    const/4 v4, 0x1

    const/4 v3, 0x0

    .line 70
    const-string v0, "UTF-8"

    invoke-static {v0}, Ljava/nio/charset/Charset;->forName(Ljava/lang/String;)Ljava/nio/charset/Charset;

    move-result-object v0

    sput-object v0, Lru/rci02/assistant/MainActivity;->UTF8:Ljava/nio/charset/Charset;

    .line 72
    const/16 v0, 0x1b

    new-array v0, v0, [Ljava/lang/String;

    const-string v1, "generativelanguage.googleapis.com"

    aput-object v1, v0, v3

    const-string v1, "api.openai.com"

    aput-object v1, v0, v4

    const-string v1, "api.anthropic.com"

    aput-object v1, v0, v5

    const-string v1, "api.deepseek.com"

    aput-object v1, v0, v6

    const-string v1, "api.x.ai"

    aput-object v1, v0, v7

    const/4 v1, 0x5

    const-string v2, "api.mistral.ai"

    aput-object v2, v0, v1

    const/4 v1, 0x6

    const-string v2, "openrouter.ai"

    aput-object v2, v0, v1

    const/4 v1, 0x7

    const-string v2, "api.perplexity.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x8

    const-string v2, "api.groq.com"

    aput-object v2, v0, v1

    const/16 v1, 0x9

    const-string v2, "integrate.api.nvidia.com"

    aput-object v2, v0, v1

    const/16 v1, 0xa

    const-string v2, "models.github.ai"

    aput-object v2, v0, v1

    const/16 v1, 0xb

    const-string v2, "api.cerebras.ai"

    aput-object v2, v0, v1

    const/16 v1, 0xc

    const-string v2, "api.sambanova.ai"

    aput-object v2, v0, v1

    const/16 v1, 0xd

    const-string v2, "router.huggingface.co"

    aput-object v2, v0, v1

    const/16 v1, 0xe

    const-string v2, "api.cohere.ai"

    aput-object v2, v0, v1

    const/16 v1, 0xf

    const-string v2, "api.together.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x10

    const-string v2, "api.together.xyz"

    aput-object v2, v0, v1

    const/16 v1, 0x11

    const-string v2, "api.fireworks.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x12

    const-string v2, "api.deepinfra.com"

    aput-object v2, v0, v1

    const/16 v1, 0x13

    const-string v2, "api.novita.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x14

    const-string v2, "api.hyperbolic.xyz"

    aput-object v2, v0, v1

    const/16 v1, 0x15

    const-string v2, "api.moonshot.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x16

    const-string v2, "api.z.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x17

    const-string v2, "dashscope-intl.aliyuncs.com"

    aput-object v2, v0, v1

    const/16 v1, 0x18

    const-string v2, "api.cloudflare.com"

    aput-object v2, v0, v1

    const/16 v1, 0x19

    const-string v2, "ai-gateway.kilo.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x1a

    const-string v2, "oai.endpoints.kepler.ai.cloud.ovh.net"

    aput-object v2, v0, v1

    sput-object v0, Lru/rci02/assistant/MainActivity;->API_HOSTS:[Ljava/lang/String;

    .line 77
    const/16 v0, 0x44

    new-array v0, v0, [Ljava/lang/String;

    const-string v1, "aistudio.google.com"

    aput-object v1, v0, v3

    const-string v1, "platform.openai.com"

    aput-object v1, v0, v4

    const-string v1, "console.anthropic.com"

    aput-object v1, v0, v5

    const-string v1, "gemini.google.com"

    aput-object v1, v0, v6

    const-string v1, "notebooklm.google.com"

    aput-object v1, v0, v7

    const/4 v1, 0x5

    const-string v2, "platform.deepseek.com"

    aput-object v2, v0, v1

    const/4 v1, 0x6

    const-string v2, "console.x.ai"

    aput-object v2, v0, v1

    const/4 v1, 0x7

    const-string v2, "console.mistral.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x8

    const-string v2, "openrouter.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x9

    const-string v2, "www.perplexity.ai"

    aput-object v2, v0, v1

    const/16 v1, 0xa

    const-string v2, "chatgpt.com"

    aput-object v2, v0, v1

    const/16 v1, 0xb

    const-string v2, "claude.ai"

    aput-object v2, v0, v1

    const/16 v1, 0xc

    const-string v2, "chat.deepseek.com"

    aput-object v2, v0, v1

    const/16 v1, 0xd

    const-string v2, "grok.com"

    aput-object v2, v0, v1

    const/16 v1, 0xe

    const-string v2, "console.groq.com"

    aput-object v2, v0, v1

    const/16 v1, 0xf

    const-string v2, "build.nvidia.com"

    aput-object v2, v0, v1

    const/16 v1, 0x10

    const-string v2, "github.com"

    aput-object v2, v0, v1

    const/16 v1, 0x11

    const-string v2, "cerebras.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x12

    const-string v2, "sambanova.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x13

    const-string v2, "huggingface.co"

    aput-object v2, v0, v1

    const/16 v1, 0x14

    const-string v2, "cohere.com"

    aput-object v2, v0, v1

    const/16 v1, 0x15

    const-string v2, "together.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x16

    const-string v2, "fireworks.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x17

    const-string v2, "deepinfra.com"

    aput-object v2, v0, v1

    const/16 v1, 0x18

    const-string v2, "novita.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x19

    const-string v2, "hyperbolic.xyz"

    aput-object v2, v0, v1

    const/16 v1, 0x1a

    const-string v2, "kimi.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x1b

    const-string v2, "moonshot.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x1c

    const-string v2, "z.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x1d

    const-string v2, "alibabacloud.com"

    aput-object v2, v0, v1

    const/16 v1, 0x1e

    const-string v2, "cloudflare.com"

    aput-object v2, v0, v1

    const/16 v1, 0x1f

    const-string v2, "t.me"

    aput-object v2, v0, v1

    const/16 v1, 0x20

    const-string v2, "telegram.me"

    aput-object v2, v0, v1

    const/16 v1, 0x21

    const-string v2, "telegram.org"

    aput-object v2, v0, v1

    const/16 v1, 0x22

    const-string v2, "kilo.ai"

    aput-object v2, v0, v1

    const/16 v1, 0x23

    const-string v2, "ovhcloud.com"

    aput-object v2, v0, v1

    const/16 v1, 0x24

    const-string v2, "vandewiele-weaving.com"

    aput-object v2, v0, v1

    const/16 v1, 0x25

    const-string v2, "vandewiele.com"

    aput-object v2, v0, v1

    const/16 v1, 0x26

    const-string v2, "kun.uz"

    aput-object v2, v0, v1

    const/16 v1, 0x27

    const-string v2, "royalwesta.com"

    aput-object v2, v0, v1

    const/16 v1, 0x28

    const-string v2, "americanplantandequipment.com"

    aput-object v2, v0, v1

    const/16 v1, 0x29

    const-string v2, "im-tex.com"

    aput-object v2, v0, v1

    const/16 v1, 0x2a

    const-string v2, "textileworldasia.com"

    aput-object v2, v0, v1

    const/16 v1, 0x2b

    const-string v2, "textileworld.com"

    aput-object v2, v0, v1

    const/16 v1, 0x2c

    const-string v2, "made-in-china.com"

    aput-object v2, v0, v1

    const/16 v1, 0x2d

    const-string v2, "sinotextilemachinery.com"

    aput-object v2, v0, v1

    const/16 v1, 0x2e

    const-string v2, "multiwaycontrol.com"

    aput-object v2, v0, v1

    const/16 v1, 0x2f

    const-string v2, "euautomation.com"

    aput-object v2, v0, v1

    const/16 v1, 0x30

    const-string v2, "pcssupply.com"

    aput-object v2, v0, v1

    const/16 v1, 0x31

    const-string v2, "manualmachine.com"

    aput-object v2, v0, v1

    const/16 v1, 0x32

    const-string v2, "danfoss.com"

    aput-object v2, v0, v1

    const/16 v1, 0x33

    const-string v2, "beckhoff.com"

    aput-object v2, v0, v1

    const/16 v1, 0x34

    const-string v2, "baumueller.com"

    aput-object v2, v0, v1

    const/16 v1, 0x35

    const-string v2, "mouser.lt"

    aput-object v2, v0, v1

    const/16 v1, 0x36

    const-string v2, "electricautomationnetwork.com"

    aput-object v2, v0, v1

    const/16 v1, 0x37

    const-string v2, "conrad.com"

    aput-object v2, v0, v1

    const/16 v1, 0x38

    const-string v2, "wikipedia.org"

    aput-object v2, v0, v1

    const/16 v1, 0x39

    const-string v2, "siemens.com"

    aput-object v2, v0, v1

    const/16 v1, 0x3a

    const-string v2, "wieland-electric.com"

    aput-object v2, v0, v1

    const/16 v1, 0x3b

    const-string v2, "rs-online.com"

    aput-object v2, v0, v1

    const/16 v1, 0x3c

    const-string v2, "elcodis.com"

    aput-object v2, v0, v1

    const/16 v1, 0x3d

    const-string v2, "directindustry.com"

    aput-object v2, v0, v1

    const/16 v1, 0x3e

    const-string v2, "farnell.com"

    aput-object v2, v0, v1

    const/16 v1, 0x3f

    const-string v2, "luetze.com"

    aput-object v2, v0, v1

    const/16 v1, 0x40

    const-string v2, "manualsdir.com"

    aput-object v2, v0, v1

    const/16 v1, 0x41

    const-string v2, "turck.us"

    aput-object v2, v0, v1

    const/16 v1, 0x42

    const-string v2, "manualslib.com"

    aput-object v2, v0, v1

    const/16 v1, 0x43

    const-string v2, "deltaww.com"

    aput-object v2, v0, v1

    sput-object v0, Lru/rci02/assistant/MainActivity;->URL_DOMAINS:[Ljava/lang/String;

    .line 866
    new-array v0, v6, [Ljava/lang/String;

    const-string v1, "application/pdf"

    aput-object v1, v0, v3

    const-string v1, "image/jpeg"

    aput-object v1, v0, v4

    const-string v1, "image/png"

    aput-object v1, v0, v5

    sput-object v0, Lru/rci02/assistant/MainActivity;->MIME_OK:[Ljava/lang/String;

    return-void
.end method

.method public constructor <init>()V
    .registers 3

    .prologue
    const/4 v1, 0x0

    .line 66
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    .line 114
    invoke-static {}, Ljava/util/concurrent/Executors;->newCachedThreadPool()Ljava/util/concurrent/ExecutorService;

    move-result-object v0

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    .line 115
    new-instance v0, Ljava/util/concurrent/ConcurrentHashMap;

    invoke-direct {v0}, Ljava/util/concurrent/ConcurrentHashMap;-><init>()V

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;

    .line 118
    const-string v0, ""

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->sharedText:Ljava/lang/String;

    .line 635
    const-string v0, ""

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->ttsLastId:Ljava/lang/String;

    .line 636
    new-instance v0, Ljava/util/concurrent/atomic/AtomicInteger;

    invoke-direct {v0}, Ljava/util/concurrent/atomic/AtomicInteger;-><init>()V

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->ttsSeq:Ljava/util/concurrent/atomic/AtomicInteger;

    .line 1318
    new-instance v0, Ljava/util/concurrent/atomic/AtomicInteger;

    invoke-direct {v0, v1}, Ljava/util/concurrent/atomic/AtomicInteger;-><init>(I)V

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->bgCount:Ljava/util/concurrent/atomic/AtomicInteger;

    .line 1319
    iput-boolean v1, p0, Lru/rci02/assistant/MainActivity;->resumed:Z

    .line 1320
    iput-boolean v1, p0, Lru/rci02/assistant/MainActivity;->notifAsked:Z

    return-void
.end method

.method static synthetic access$000(Lru/rci02/assistant/MainActivity;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->serve(Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$1000(Ljava/lang/String;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    invoke-static {p0}, Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$1100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$1200(Lru/rci02/assistant/MainActivity;)Ljava/io/File;
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->camDir()Ljava/io/File;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$1300(Lru/rci02/assistant/MainActivity;Ljava/io/File;)Lorg/json/JSONObject;
    .registers 3
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->processPhoto(Ljava/io/File;)Lorg/json/JSONObject;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$1400(Lru/rci02/assistant/MainActivity;)Landroid/speech/tts/TextToSpeech;
    .registers 2

    .prologue
    .line 66
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;

    return-object v0
.end method

.method static synthetic access$1402(Lru/rci02/assistant/MainActivity;Landroid/speech/tts/TextToSpeech;)Landroid/speech/tts/TextToSpeech;
    .registers 2

    .prologue
    .line 66
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;

    return-object p1
.end method

.method static synthetic access$1500(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->ttsPendingText:Ljava/lang/String;

    return-object v0
.end method

.method static synthetic access$1502(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->ttsPendingText:Ljava/lang/String;

    return-object p1
.end method

.method static synthetic access$1600(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->ttsPendingLang:Ljava/lang/String;

    return-object v0
.end method

.method static synthetic access$1602(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->ttsPendingLang:Ljava/lang/String;

    return-object p1
.end method

.method static synthetic access$1700(Lru/rci02/assistant/MainActivity;)Z
    .registers 2

    .prologue
    .line 66
    iget-boolean v0, p0, Lru/rci02/assistant/MainActivity;->ttsReady:Z

    return v0
.end method

.method static synthetic access$1702(Lru/rci02/assistant/MainActivity;Z)Z
    .registers 2

    .prologue
    .line 66
    iput-boolean p1, p0, Lru/rci02/assistant/MainActivity;->ttsReady:Z

    return p1
.end method

.method static synthetic access$1802(Lru/rci02/assistant/MainActivity;Z)Z
    .registers 2

    .prologue
    .line 66
    iput-boolean p1, p0, Lru/rci02/assistant/MainActivity;->ttsFailed:Z

    return p1
.end method

.method static synthetic access$1900(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->ttsLastId:Ljava/lang/String;

    return-object v0
.end method

.method static synthetic access$1902(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->ttsLastId:Ljava/lang/String;

    return-object p1
.end method

.method static synthetic access$200(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/MainActivity$SelWebView;
    .registers 2

    .prologue
    .line 66
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    return-object v0
.end method

.method static synthetic access$2000(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1, p2}, Lru/rci02/assistant/MainActivity;->ttsNow(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$2100()Ljava/nio/charset/Charset;
    .registers 1

    .prologue
    .line 66
    sget-object v0, Lru/rci02/assistant/MainActivity;->UTF8:Ljava/nio/charset/Charset;

    return-object v0
.end method

.method static synthetic access$2200(Lru/rci02/assistant/MainActivity;)Ljava/io/File;
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->docsDir()Ljava/io/File;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$2300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1, p2}, Lru/rci02/assistant/MainActivity;->bkProgress(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$2400(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/BackupZip$Writer;
    .registers 2

    .prologue
    .line 66
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;

    return-object v0
.end method

.method static synthetic access$2402(Lru/rci02/assistant/MainActivity;Lru/rci02/assistant/BackupZip$Writer;)Lru/rci02/assistant/BackupZip$Writer;
    .registers 2

    .prologue
    .line 66
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;

    return-object p1
.end method

.method static synthetic access$2500(Lru/rci02/assistant/MainActivity;)V
    .registers 1

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->bkCloseIn()V

    return-void
.end method

.method static synthetic access$2600(Lru/rci02/assistant/MainActivity;)Ljava/io/File;
    .registers 2

    .prologue
    .line 66
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkIn:Ljava/io/File;

    return-object v0
.end method

.method static synthetic access$2602(Lru/rci02/assistant/MainActivity;Ljava/io/File;)Ljava/io/File;
    .registers 2

    .prologue
    .line 66
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->bkIn:Ljava/io/File;

    return-object p1
.end method

.method static synthetic access$2700(Lru/rci02/assistant/MainActivity;)Ljava/io/File;
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->bkDir()Ljava/io/File;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$2800(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/BackupZip$Reader_;
    .registers 2

    .prologue
    .line 66
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;

    return-object v0
.end method

.method static synthetic access$2802(Lru/rci02/assistant/MainActivity;Lru/rci02/assistant/BackupZip$Reader_;)Lru/rci02/assistant/BackupZip$Reader_;
    .registers 2

    .prologue
    .line 66
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;

    return-object p1
.end method

.method static synthetic access$2900(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;Ljava/lang/String;ILjava/lang/String;Lorg/json/JSONArray;)V
    .registers 6

    .prologue
    .line 66
    invoke-direct/range {p0 .. p5}, Lru/rci02/assistant/MainActivity;->listDir(Landroid/net/Uri;Ljava/lang/String;ILjava/lang/String;Lorg/json/JSONArray;)V

    return-void
.end method

.method static synthetic access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 4

    .prologue
    .line 66
    invoke-direct {p0, p1, p2, p3}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$3000(Ljava/lang/String;)Z
    .registers 2

    .prologue
    .line 66
    invoke-static {p0}, Lru/rci02/assistant/MainActivity;->isLoopback(Ljava/lang/String;)Z

    move-result v0

    return v0
.end method

.method static synthetic access$3100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Z
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->hostAllowed(Ljava/lang/String;)Z

    move-result v0

    return v0
.end method

.method static synthetic access$3200(Lru/rci02/assistant/MainActivity;)Ljava/util/Map;
    .registers 2

    .prologue
    .line 66
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;

    return-object v0
.end method

.method static synthetic access$3300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->startCamera(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$3400(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->startPhotoPick(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$3500(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1, p2}, Lru/rci02/assistant/MainActivity;->startSpeech(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$3600(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1, p2}, Lru/rci02/assistant/MainActivity;->ttsSpeak(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$3700(Lru/rci02/assistant/MainActivity;)V
    .registers 1

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->ttsStop()V

    return-void
.end method

.method static synthetic access$3800(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->startTextPick(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$3900(Lru/rci02/assistant/MainActivity;)V
    .registers 1

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->startPick()V

    return-void
.end method

.method static synthetic access$400(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;)Ljava/lang/String;
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->displayName(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$4000(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 5

    .prologue
    .line 66
    invoke-direct {p0, p1, p2, p3, p4}, Lru/rci02/assistant/MainActivity;->saveToDocuments(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$4100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 5

    .prologue
    .line 66
    invoke-direct {p0, p1, p2, p3, p4}, Lru/rci02/assistant/MainActivity;->saveFileAs(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$4200(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->bkBegin()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$4300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->bkEntry(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$4400(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->bkWrite(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$4500(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1, p2}, Lru/rci02/assistant/MainActivity;->bkFinish(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$4600(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1, p2}, Lru/rci02/assistant/MainActivity;->bkSaveDocuments(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$4700(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1, p2}, Lru/rci02/assistant/MainActivity;->bkSaveAs(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$4800(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->bkPick(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$4900(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Z)V
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1, p2}, Lru/rci02/assistant/MainActivity;->bkExtract(Ljava/lang/String;Z)V

    return-void
.end method

.method static synthetic access$500(Lru/rci02/assistant/MainActivity;)Ljava/io/File;
    .registers 2

    .prologue
    .line 66
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;

    return-object v0
.end method

.method static synthetic access$5000(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Z
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->installed(Ljava/lang/String;)Z

    move-result v0

    return v0
.end method

.method static synthetic access$5100(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->sharedText:Ljava/lang/String;

    return-object v0
.end method

.method static synthetic access$5102(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->sharedText:Ljava/lang/String;

    return-object p1
.end method

.method static synthetic access$5200(Lru/rci02/assistant/MainActivity;)V
    .registers 1

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->startPickFolder()V

    return-void
.end method

.method static synthetic access$5300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1, p2}, Lru/rci02/assistant/MainActivity;->scanFolder(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$5400(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 5

    .prologue
    .line 66
    invoke-direct {p0, p1, p2, p3, p4}, Lru/rci02/assistant/MainActivity;->importFolderFile(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$5500(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V
    .registers 7

    .prologue
    .line 66
    invoke-direct/range {p0 .. p6}, Lru/rci02/assistant/MainActivity;->httpCall(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V

    return-void
.end method

.method static synthetic access$5600(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/SecureStore;
    .registers 2

    .prologue
    .line 66
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->secure:Lru/rci02/assistant/SecureStore;

    return-object v0
.end method

.method static synthetic access$5700()[Ljava/lang/String;
    .registers 1

    .prologue
    .line 66
    sget-object v0, Lru/rci02/assistant/MainActivity;->URL_DOMAINS:[Ljava/lang/String;

    return-object v0
.end method

.method static synthetic access$5800(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;)Ljava/lang/String;
    .registers 6

    .prologue
    .line 66
    invoke-direct {p0, p1, p2, p3, p4}, Lru/rci02/assistant/MainActivity;->openExternal(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$5900(Ljava/lang/String;)Z
    .registers 2

    .prologue
    .line 66
    invoke-static {p0}, Lru/rci02/assistant/MainActivity;->customHostValid(Ljava/lang/String;)Z

    move-result v0

    return v0
.end method

.method static synthetic access$600(Lru/rci02/assistant/MainActivity;Ljava/io/InputStream;Ljava/io/OutputStream;)J
    .registers 5
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 66
    invoke-direct {p0, p1, p2}, Lru/rci02/assistant/MainActivity;->copyAll(Ljava/io/InputStream;Ljava/io/OutputStream;)J

    move-result-wide v0

    return-wide v0
.end method

.method static synthetic access$6000(Lru/rci02/assistant/MainActivity;)Ljava/util/Set;
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->customHosts()Ljava/util/Set;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$6100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->bgBegin(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$6200(Lru/rci02/assistant/MainActivity;)V
    .registers 1

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->bgEnd()V

    return-void
.end method

.method static synthetic access$6300(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->bgState()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$6400(Lru/rci02/assistant/MainActivity;)Z
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->bgRequestIgnoreBattery()Z

    move-result v0

    return v0
.end method

.method static synthetic access$6500(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->lastExit()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$6600(Lru/rci02/assistant/MainActivity;)Z
    .registers 2

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->openAppSettings()Z

    move-result v0

    return v0
.end method

.method static synthetic access$6700(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 3

    .prologue
    .line 66
    invoke-direct {p0, p1, p2}, Lru/rci02/assistant/MainActivity;->notifyDone(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$700(Lru/rci02/assistant/MainActivity;)V
    .registers 1

    .prologue
    .line 66
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->bkDiscard()V

    return-void
.end method

.method static synthetic access$800(Ljava/lang/Exception;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 66
    invoke-static {p0}, Lru/rci02/assistant/MainActivity;->errText(Ljava/lang/Exception;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$900(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;Ljava/lang/String;Ljava/lang/String;)Lorg/json/JSONObject;
    .registers 5
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .prologue
    .line 66
    invoke-direct {p0, p1, p2, p3}, Lru/rci02/assistant/MainActivity;->importUri(Landroid/net/Uri;Ljava/lang/String;Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v0

    return-object v0
.end method

.method private bgBegin(Ljava/lang/String;)V
    .registers 5

    .prologue
    .line 1323
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bgCount:Ljava/util/concurrent/atomic/AtomicInteger;

    invoke-virtual {v0}, Ljava/util/concurrent/atomic/AtomicInteger;->incrementAndGet()I

    .line 1325
    :try_start_5
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lru/rci02/assistant/BgService;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 1326
    const-string v1, "text"

    if-nez p1, :cond_12

    const-string p1, ""

    :cond_12
    invoke-virtual {v0, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 1327
    invoke-virtual {p0, v0}, Lru/rci02/assistant/MainActivity;->startService(Landroid/content/Intent;)Landroid/content/ComponentName;
    :try_end_18
    .catch Ljava/lang/Throwable; {:try_start_5 .. :try_end_18} :catch_2e

    .line 1329
    :goto_18
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x21

    if-lt v0, v1, :cond_2d

    iget-boolean v0, p0, Lru/rci02/assistant/MainActivity;->notifAsked:Z

    if-nez v0, :cond_2d

    .line 1330
    const/4 v0, 0x1

    iput-boolean v0, p0, Lru/rci02/assistant/MainActivity;->notifAsked:Z

    .line 1331
    new-instance v0, Lru/rci02/assistant/MainActivity$19;

    invoke-direct {v0, p0}, Lru/rci02/assistant/MainActivity$19;-><init>(Lru/rci02/assistant/MainActivity;)V

    invoke-virtual {p0, v0}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    .line 1335
    :cond_2d
    return-void

    .line 1328
    :catch_2e
    move-exception v0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "startService: "

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/Class;->getSimpleName()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, " "

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lru/rci02/assistant/BgService;->lastErr:Ljava/lang/String;

    goto :goto_18
.end method

.method private bgEnd()V
    .registers 4

    .prologue
    .line 1338
    :cond_0
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bgCount:Ljava/util/concurrent/atomic/AtomicInteger;

    invoke-virtual {v0}, Ljava/util/concurrent/atomic/AtomicInteger;->get()I

    move-result v0

    if-gtz v0, :cond_1b

    .line 1339
    :goto_8
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bgCount:Ljava/util/concurrent/atomic/AtomicInteger;

    invoke-virtual {v0}, Ljava/util/concurrent/atomic/AtomicInteger;->get()I

    move-result v0

    if-gtz v0, :cond_1a

    .line 1340
    :try_start_10
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lru/rci02/assistant/BgService;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    invoke-virtual {p0, v0}, Lru/rci02/assistant/MainActivity;->stopService(Landroid/content/Intent;)Z
    :try_end_1a
    .catch Ljava/lang/Throwable; {:try_start_10 .. :try_end_1a} :catch_26

    .line 1342
    :cond_1a
    :goto_1a
    return-void

    .line 1338
    :cond_1b
    iget-object v1, p0, Lru/rci02/assistant/MainActivity;->bgCount:Ljava/util/concurrent/atomic/AtomicInteger;

    add-int/lit8 v2, v0, -0x1

    invoke-virtual {v1, v0, v2}, Ljava/util/concurrent/atomic/AtomicInteger;->compareAndSet(II)Z

    move-result v0

    if-eqz v0, :cond_0

    goto :goto_8

    .line 1340
    :catch_26
    move-exception v0

    goto :goto_1a
.end method

.method private bgRequestIgnoreBattery()Z
    .registers 6

    .prologue
    const/4 v0, 0x1

    .line 1387
    :try_start_1
    new-instance v1, Landroid/content/Intent;

    const-string v2, "android.settings.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS"

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "package:"

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getPackageName()Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    invoke-static {v3}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v3

    invoke-direct {v1, v2, v3}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    .line 1388
    const/high16 v2, 0x10000000

    invoke-virtual {v1, v2}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 1389
    invoke-virtual {p0, v1}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V
    :try_end_2b
    .catch Ljava/lang/Throwable; {:try_start_1 .. :try_end_2b} :catch_2c

    .line 1392
    :goto_2b
    return v0

    .line 1391
    :catch_2c
    move-exception v1

    .line 1392
    :try_start_2d
    new-instance v1, Landroid/content/Intent;

    const-string v2, "android.settings.IGNORE_BATTERY_OPTIMIZATION_SETTINGS"

    invoke-direct {v1, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const/high16 v2, 0x10000000

    invoke-virtual {v1, v2}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    invoke-virtual {p0, v1}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V
    :try_end_3c
    .catch Ljava/lang/Throwable; {:try_start_2d .. :try_end_3c} :catch_3d

    goto :goto_2b

    :catch_3d
    move-exception v0

    const/4 v0, 0x0

    goto :goto_2b
.end method

.method private bgState()Ljava/lang/String;
    .registers 7

    .prologue
    const/4 v1, 0x1

    const/4 v2, 0x0

    .line 1344
    new-instance v3, Lorg/json/JSONObject;

    invoke-direct {v3}, Lorg/json/JSONObject;-><init>()V

    .line 1347
    :try_start_7
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v4, 0x17

    if-lt v0, v4, :cond_8c

    const-string v0, "power"

    invoke-virtual {p0, v0}, Lru/rci02/assistant/MainActivity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/os/PowerManager;

    if-eqz v0, :cond_79

    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getPackageName()Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v0, v4}, Landroid/os/PowerManager;->isIgnoringBatteryOptimizations(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_79

    move v0, v1

    .line 1349
    :goto_22
    sget v4, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v5, 0x21

    if-lt v4, v5, :cond_30

    const-string v4, "android.permission.POST_NOTIFICATIONS"

    invoke-virtual {p0, v4}, Lru/rci02/assistant/MainActivity;->checkSelfPermission(Ljava/lang/String;)I

    move-result v4

    if-nez v4, :cond_7b

    .line 1350
    :cond_30
    :goto_30
    const-string v2, "active"

    iget-object v4, p0, Lru/rci02/assistant/MainActivity;->bgCount:Ljava/util/concurrent/atomic/AtomicInteger;

    invoke-virtual {v4}, Ljava/util/concurrent/atomic/AtomicInteger;->get()I

    move-result v4

    invoke-virtual {v3, v2, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v2, "ignoring"

    invoke-virtual {v3, v2, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v0, "notif"

    invoke-virtual {v3, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v0, "sdk"

    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    invoke-virtual {v3, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 1351
    const-string v0, "svc"

    sget-boolean v1, Lru/rci02/assistant/BgService;->running:Z

    invoke-virtual {v3, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v1, "err"

    sget-object v0, Lru/rci02/assistant/BgService;->lastErr:Ljava/lang/String;

    if-nez v0, :cond_7d

    const-string v0, ""

    :goto_5b
    invoke-virtual {v3, v1, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1352
    const-string v1, "maker"

    sget-object v0, Landroid/os/Build;->MANUFACTURER:Ljava/lang/String;

    if-nez v0, :cond_80

    const-string v0, ""

    :goto_66
    invoke-virtual {v3, v1, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "model"

    sget-object v0, Landroid/os/Build;->MODEL:Ljava/lang/String;

    if-nez v0, :cond_87

    const-string v0, ""

    :goto_71
    invoke-virtual {v3, v1, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_74
    .catch Ljava/lang/Exception; {:try_start_7 .. :try_end_74} :catch_8a

    .line 1354
    :goto_74
    invoke-virtual {v3}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0

    :cond_79
    move v0, v2

    .line 1347
    goto :goto_22

    :cond_7b
    move v1, v2

    .line 1349
    goto :goto_30

    .line 1351
    :cond_7d
    :try_start_7d
    sget-object v0, Lru/rci02/assistant/BgService;->lastErr:Ljava/lang/String;

    goto :goto_5b

    .line 1352
    :cond_80
    sget-object v0, Landroid/os/Build;->MANUFACTURER:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v0

    goto :goto_66

    :cond_87
    sget-object v0, Landroid/os/Build;->MODEL:Ljava/lang/String;
    :try_end_89
    .catch Ljava/lang/Exception; {:try_start_7d .. :try_end_89} :catch_8a

    goto :goto_71

    .line 1353
    :catch_8a
    move-exception v0

    goto :goto_74

    :cond_8c
    move v0, v2

    goto :goto_22
.end method

.method private declared-synchronized bkBegin()Ljava/lang/String;
    .registers 4

    .prologue
    .line 735
    monitor-enter p0

    :try_start_1
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->bkDiscard()V
    :try_end_4
    .catchall {:try_start_1 .. :try_end_4} :catchall_27

    .line 736
    :try_start_4
    new-instance v0, Ljava/io/File;

    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->bkDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "out.zip"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;

    new-instance v0, Lru/rci02/assistant/BackupZip$Writer;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;

    invoke-direct {v0, v1}, Lru/rci02/assistant/BackupZip$Writer;-><init>(Ljava/io/File;)V

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;

    const-string v0, ""
    :try_end_1c
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_1c} :catch_1e
    .catchall {:try_start_4 .. :try_end_1c} :catchall_27

    .line 737
    :goto_1c
    monitor-exit p0

    return-object v0

    :catch_1e
    move-exception v0

    :try_start_1f
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->bkDiscard()V

    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->errText(Ljava/lang/Exception;)Ljava/lang/String;
    :try_end_25
    .catchall {:try_start_1f .. :try_end_25} :catchall_27

    move-result-object v0

    goto :goto_1c

    .line 735
    :catchall_27
    move-exception v0

    monitor-exit p0

    throw v0
.end method

.method private declared-synchronized bkCloseIn()V
    .registers 2

    .prologue
    .line 826
    monitor-enter p0

    :try_start_1
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;

    if-eqz v0, :cond_d

    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;

    invoke-virtual {v0}, Lru/rci02/assistant/BackupZip$Reader_;->close()V

    const/4 v0, 0x0

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;

    .line 827
    :cond_d
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkIn:Ljava/io/File;

    if-eqz v0, :cond_19

    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkIn:Ljava/io/File;

    invoke-virtual {v0}, Ljava/io/File;->delete()Z

    const/4 v0, 0x0

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->bkIn:Ljava/io/File;
    :try_end_19
    .catchall {:try_start_1 .. :try_end_19} :catchall_1b

    .line 828
    :cond_19
    monitor-exit p0

    return-void

    .line 826
    :catchall_1b
    move-exception v0

    monitor-exit p0

    throw v0
.end method

.method private bkDir()Ljava/io/File;
    .registers 4

    .prologue
    .line 730
    new-instance v0, Ljava/io/File;

    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getCacheDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "backup"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->isDirectory()Z

    move-result v1

    if-nez v1, :cond_14

    invoke-virtual {v0}, Ljava/io/File;->mkdirs()Z

    :cond_14
    return-object v0
.end method

.method private declared-synchronized bkDiscard()V
    .registers 2

    .prologue
    .line 740
    monitor-enter p0

    :try_start_1
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;

    if-eqz v0, :cond_d

    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;

    invoke-virtual {v0}, Lru/rci02/assistant/BackupZip$Writer;->abort()V

    const/4 v0, 0x0

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;

    .line 741
    :cond_d
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;

    if-eqz v0, :cond_19

    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;

    invoke-virtual {v0}, Ljava/io/File;->delete()Z

    const/4 v0, 0x0

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;
    :try_end_19
    .catchall {:try_start_1 .. :try_end_19} :catchall_1b

    .line 742
    :cond_19
    monitor-exit p0

    return-void

    .line 740
    :catchall_1b
    move-exception v0

    monitor-exit p0

    throw v0
.end method

.method private declared-synchronized bkEntry(Ljava/lang/String;)Ljava/lang/String;
    .registers 3

    .prologue
    .line 744
    monitor-enter p0

    :try_start_1
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;

    if-nez v0, :cond_9

    const-string v0, "\u043a\u043e\u043f\u0438\u044f \u043d\u0435 \u043d\u0430\u0447\u0430\u0442\u0430"
    :try_end_7
    .catchall {:try_start_1 .. :try_end_7} :catchall_17

    .line 745
    :goto_7
    monitor-exit p0

    return-object v0

    :cond_9
    :try_start_9
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;

    invoke-virtual {v0, p1}, Lru/rci02/assistant/BackupZip$Writer;->entry(Ljava/lang/String;)V

    const-string v0, ""
    :try_end_10
    .catch Ljava/lang/Exception; {:try_start_9 .. :try_end_10} :catch_11
    .catchall {:try_start_9 .. :try_end_10} :catchall_17

    goto :goto_7

    :catch_11
    move-exception v0

    :try_start_12
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->errText(Ljava/lang/Exception;)Ljava/lang/String;
    :try_end_15
    .catchall {:try_start_12 .. :try_end_15} :catchall_17

    move-result-object v0

    goto :goto_7

    .line 744
    :catchall_17
    move-exception v0

    monitor-exit p0

    throw v0
.end method

.method private bkExtract(Ljava/lang/String;Z)V
    .registers 5

    .prologue
    .line 851
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lru/rci02/assistant/MainActivity$15;

    invoke-direct {v1, p0, p2, p1}, Lru/rci02/assistant/MainActivity$15;-><init>(Lru/rci02/assistant/MainActivity;ZLjava/lang/String;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 862
    return-void
.end method

.method private bkFinish(Ljava/lang/String;Ljava/lang/String;)V
    .registers 5

    .prologue
    .line 752
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lru/rci02/assistant/MainActivity$12;

    invoke-direct {v1, p0, p2, p1}, Lru/rci02/assistant/MainActivity$12;-><init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 766
    return-void
.end method

.method private bkOpenPicked(Ljava/lang/String;Landroid/net/Uri;)V
    .registers 5

    .prologue
    .line 831
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lru/rci02/assistant/MainActivity$14;

    invoke-direct {v1, p0, p2, p1}, Lru/rci02/assistant/MainActivity$14;-><init>(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;Ljava/lang/String;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 849
    return-void
.end method

.method private bkPick(Ljava/lang/String;)V
    .registers 6

    .prologue
    .line 819
    :try_start_0
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->bkPickReq:Ljava/lang/String;

    .line 820
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 821
    const-string v1, "android.intent.category.OPENABLE"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "*/*"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 822
    const/16 v1, 0x3ed

    invoke-virtual {p0, v0, v1}, Lru/rci02/assistant/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_18
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_18} :catch_19

    .line 824
    :goto_18
    return-void

    .line 823
    :catch_19
    move-exception v0

    const/4 v1, 0x0

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->bkPickReq:Ljava/lang/String;

    const-string v1, ""

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u0432\u044b\u0431\u043e\u0440 \u0444\u0430\u0439\u043b\u0430: "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, p1, v1, v0}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_18
.end method

.method private bkProgress(Ljava/lang/String;Ljava/lang/String;)V
    .registers 5

    .prologue
    .line 732
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "window.__native.onProgress("

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-static {p1}, Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ","

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-static {p2}, Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ")"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    return-void
.end method

.method private bkSaveAs(Ljava/lang/String;Ljava/lang/String;)V
    .registers 7

    .prologue
    .line 811
    :try_start_0
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->bkSaveReq:Ljava/lang/String;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity;->bkSaveName:Ljava/lang/String;

    .line 812
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.CREATE_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 813
    const-string v1, "android.intent.category.OPENABLE"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "application/zip"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "android.intent.extra.TITLE"

    invoke-virtual {v0, v1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 814
    const/16 v1, 0x3ec

    invoke-virtual {p0, v0, v1}, Lru/rci02/assistant/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_1f
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_1f} :catch_20

    .line 816
    :goto_1f
    return-void

    .line 815
    :catch_20
    move-exception v0

    const/4 v1, 0x0

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->bkSaveReq:Ljava/lang/String;

    const-string v1, ""

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u0432\u044b\u0431\u043e\u0440 \u043c\u0435\u0441\u0442\u0430 \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u0438\u044f: "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, p1, v1, v0}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_1f
.end method

.method private bkSaveDocuments(Ljava/lang/String;Ljava/lang/String;)V
    .registers 5

    .prologue
    .line 774
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lru/rci02/assistant/MainActivity$13;

    invoke-direct {v1, p0, p1, p2}, Lru/rci02/assistant/MainActivity$13;-><init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 808
    return-void
.end method

.method private declared-synchronized bkWrite(Ljava/lang/String;)Ljava/lang/String;
    .registers 3

    .prologue
    .line 748
    monitor-enter p0

    :try_start_1
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;

    if-nez v0, :cond_9

    const-string v0, "\u043a\u043e\u043f\u0438\u044f \u043d\u0435 \u043d\u0430\u0447\u0430\u0442\u0430"
    :try_end_7
    .catchall {:try_start_1 .. :try_end_7} :catchall_17

    .line 749
    :goto_7
    monitor-exit p0

    return-object v0

    :cond_9
    :try_start_9
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;

    invoke-virtual {v0, p1}, Lru/rci02/assistant/BackupZip$Writer;->write(Ljava/lang/String;)V

    const-string v0, ""
    :try_end_10
    .catch Ljava/lang/Exception; {:try_start_9 .. :try_end_10} :catch_11
    .catchall {:try_start_9 .. :try_end_10} :catchall_17

    goto :goto_7

    :catch_11
    move-exception v0

    :try_start_12
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->errText(Ljava/lang/Exception;)Ljava/lang/String;
    :try_end_15
    .catchall {:try_start_12 .. :try_end_15} :catchall_17

    move-result-object v0

    goto :goto_7

    .line 748
    :catchall_17
    move-exception v0

    monitor-exit p0

    throw v0
.end method

.method private camDir()Ljava/io/File;
    .registers 4

    .prologue
    .line 540
    new-instance v0, Ljava/io/File;

    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getCacheDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "cam"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->isDirectory()Z

    move-result v1

    if-nez v1, :cond_14

    invoke-virtual {v0}, Ljava/io/File;->mkdirs()Z

    :cond_14
    return-object v0
.end method

.method private copyAll(Ljava/io/InputStream;Ljava/io/OutputStream;)J
    .registers 9
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 768
    const/high16 v0, 0x10000

    new-array v2, v0, [B

    const-wide/16 v0, 0x0

    .line 769
    :goto_6
    invoke-virtual {p1, v2}, Ljava/io/InputStream;->read([B)I

    move-result v3

    if-lez v3, :cond_13

    const/4 v4, 0x0

    invoke-virtual {p2, v2, v4, v3}, Ljava/io/OutputStream;->write([BII)V

    int-to-long v4, v3

    add-long/2addr v0, v4

    goto :goto_6

    .line 770
    :cond_13
    return-wide v0
.end method

.method private static customHostValid(Ljava/lang/String;)Z
    .registers 6

    .prologue
    const/4 v1, 0x1

    const/4 v0, 0x0

    .line 986
    if-nez p0, :cond_5

    .line 991
    :cond_4
    :goto_4
    return v0

    .line 987
    :cond_5
    invoke-virtual {p0}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v2

    .line 988
    invoke-static {v2}, Lru/rci02/assistant/MainActivity;->isLoopback(Ljava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_11

    move v0, v1

    goto :goto_4

    .line 989
    :cond_11
    invoke-virtual {v2}, Ljava/lang/String;->length()I

    move-result v3

    const/4 v4, 0x4

    if-lt v3, v4, :cond_4

    invoke-virtual {v2}, Ljava/lang/String;->length()I

    move-result v3

    const/16 v4, 0xfd

    if-gt v3, v4, :cond_4

    const-string v3, "[a-z0-9]([a-z0-9.-]*[a-z0-9])?"

    invoke-virtual {v2, v3}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_4

    const/16 v3, 0x2e

    invoke-virtual {v2, v3}, Ljava/lang/String;->indexOf(I)I

    move-result v3

    if-ltz v3, :cond_4

    .line 990
    const-string v3, "[0-9.]+"

    invoke-virtual {v2, v3}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v3

    if-nez v3, :cond_4

    const-string v3, "localhost"

    invoke-virtual {v2, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-nez v3, :cond_4

    const-string v3, ".local"

    invoke-virtual {v2, v3}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v3

    if-nez v3, :cond_4

    const-string v3, ".localhost"

    invoke-virtual {v2, v3}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v3

    if-nez v3, :cond_4

    const-string v3, ".internal"

    invoke-virtual {v2, v3}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v3

    if-nez v3, :cond_4

    const-string v3, ".lan"

    invoke-virtual {v2, v3}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v3

    if-nez v3, :cond_4

    const-string v3, "app.local"

    invoke-virtual {v2, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-nez v2, :cond_4

    move v0, v1

    .line 991
    goto :goto_4
.end method

.method private customHosts()Ljava/util/Set;
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()",
            "Ljava/util/Set",
            "<",
            "Ljava/lang/String;",
            ">;"
        }
    .end annotation

    .prologue
    .line 973
    const-string v0, "rci02_prefs"

    const/4 v1, 0x0

    invoke-virtual {p0, v0, v1}, Lru/rci02/assistant/MainActivity;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v0

    .line 974
    const-string v1, "customHosts"

    const/4 v2, 0x0

    invoke-interface {v0, v1, v2}, Landroid/content/SharedPreferences;->getStringSet(Ljava/lang/String;Ljava/util/Set;)Ljava/util/Set;

    move-result-object v1

    .line 975
    if-nez v1, :cond_16

    new-instance v0, Ljava/util/HashSet;

    invoke-direct {v0}, Ljava/util/HashSet;-><init>()V

    :goto_15
    return-object v0

    :cond_16
    new-instance v0, Ljava/util/HashSet;

    invoke-direct {v0, v1}, Ljava/util/HashSet;-><init>(Ljava/util/Collection;)V

    goto :goto_15
.end method

.method private displayName(Landroid/net/Uri;)Ljava/lang/String;
    .registers 10

    .prologue
    const/4 v7, 0x0

    .line 490
    const-string v6, "document"

    .line 493
    :try_start_3
    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    const/4 v1, 0x1

    new-array v2, v1, [Ljava/lang/String;

    const/4 v1, 0x0

    const-string v3, "_display_name"

    aput-object v3, v2, v1

    const/4 v3, 0x0

    const/4 v4, 0x0

    const/4 v5, 0x0

    move-object v1, p1

    invoke-virtual/range {v0 .. v5}, Landroid/content/ContentResolver;->query(Landroid/net/Uri;[Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/lang/String;)Landroid/database/Cursor;
    :try_end_16
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_16} :catch_32
    .catchall {:try_start_3 .. :try_end_16} :catchall_3b

    move-result-object v1

    .line 494
    if-eqz v1, :cond_4a

    :try_start_19
    invoke-interface {v1}, Landroid/database/Cursor;->moveToFirst()Z

    move-result v0

    if-eqz v0, :cond_4a

    const/4 v0, 0x0

    invoke-interface {v1, v0}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_4a

    const/4 v0, 0x0

    invoke-interface {v1, v0}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;
    :try_end_2a
    .catch Ljava/lang/Exception; {:try_start_19 .. :try_end_2a} :catch_45
    .catchall {:try_start_19 .. :try_end_2a} :catchall_42

    move-result-object v6

    move-object v0, v6

    .line 496
    :goto_2c
    if-eqz v1, :cond_31

    invoke-interface {v1}, Landroid/database/Cursor;->close()V

    .line 497
    :cond_31
    :goto_31
    return-object v0

    .line 495
    :catch_32
    move-exception v0

    move-object v0, v7

    .line 496
    :goto_34
    if-eqz v0, :cond_48

    invoke-interface {v0}, Landroid/database/Cursor;->close()V

    move-object v0, v6

    goto :goto_31

    :catchall_3b
    move-exception v0

    :goto_3c
    if-eqz v7, :cond_41

    invoke-interface {v7}, Landroid/database/Cursor;->close()V

    :cond_41
    throw v0

    :catchall_42
    move-exception v0

    move-object v7, v1

    goto :goto_3c

    .line 495
    :catch_45
    move-exception v0

    move-object v0, v1

    goto :goto_34

    :cond_48
    move-object v0, v6

    goto :goto_31

    :cond_4a
    move-object v0, v6

    goto :goto_2c
.end method

.method private docsDir()Ljava/io/File;
    .registers 4

    .prologue
    .line 731
    new-instance v0, Ljava/io/File;

    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "docs"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    return-object v0
.end method

.method private static errText(Ljava/lang/Exception;)Ljava/lang/String;
    .registers 4

    .prologue
    .line 483
    invoke-virtual {p0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    if-nez v0, :cond_11

    invoke-virtual {p0}, Ljava/lang/Exception;->toString()Ljava/lang/String;

    move-result-object v0

    .line 484
    :goto_a
    instance-of v1, p0, Ljava/lang/SecurityException;

    if-eqz v1, :cond_16

    const-string v0, "\u041d\u0435\u0442 \u0434\u043e\u0441\u0442\u0443\u043f\u0430 \u043a \u0444\u0430\u0439\u043b\u0443 \u0438\u043b\u0438 \u043f\u0430\u043f\u043a\u0435 \u2014 \u0432\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u0438\u0445 \u0437\u0430\u043d\u043e\u0432\u043e"

    .line 486
    :cond_10
    :goto_10
    return-object v0

    .line 483
    :cond_11
    invoke-virtual {p0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    goto :goto_a

    .line 485
    :cond_16
    instance-of v1, p0, Ljava/io/FileNotFoundException;

    if-nez v1, :cond_22

    const-string v1, "ENOSPC"

    invoke-virtual {v0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v1

    if-eqz v1, :cond_10

    :cond_22
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "\u041d\u0435\u0434\u043e\u0441\u0442\u0430\u0442\u043e\u0447\u043d\u043e \u043c\u0435\u0441\u0442\u0430 \u0438\u043b\u0438 \u0444\u0430\u0439\u043b \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u0435\u043d: "

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    goto :goto_10
.end method

.method private finishPhoto(Ljava/lang/String;Landroid/net/Uri;)V
    .registers 5

    .prologue
    .line 602
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lru/rci02/assistant/MainActivity$8;

    invoke-direct {v1, p0, p2, p1}, Lru/rci02/assistant/MainActivity$8;-><init>(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;Ljava/lang/String;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 618
    return-void
.end method

.method private grabShared(Landroid/content/Intent;)V
    .registers 5

    .prologue
    .line 120
    if-nez p1, :cond_3

    .line 127
    :cond_2
    :goto_2
    return-void

    .line 122
    :cond_3
    :try_start_3
    invoke-virtual {p1}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v1

    const/4 v0, 0x0

    .line 123
    const-string v2, "android.intent.action.SEND"

    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_2d

    const-string v1, "android.intent.extra.TEXT"

    invoke-virtual {p1, v1}, Landroid/content/Intent;->getCharSequenceExtra(Ljava/lang/String;)Ljava/lang/CharSequence;

    move-result-object v1

    if-eqz v1, :cond_1c

    invoke-interface {v1}, Ljava/lang/CharSequence;->toString()Ljava/lang/String;

    move-result-object v0

    .line 125
    :cond_1c
    :goto_1c
    if-eqz v0, :cond_2

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v1

    if-lez v1, :cond_2

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->sharedText:Ljava/lang/String;

    goto :goto_2

    .line 126
    :catch_2b
    move-exception v0

    goto :goto_2

    .line 124
    :cond_2d
    const-string v2, "android.intent.action.PROCESS_TEXT"

    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_1c

    const-string v1, "android.intent.extra.PROCESS_TEXT"

    invoke-virtual {p1, v1}, Landroid/content/Intent;->getCharSequenceExtra(Ljava/lang/String;)Ljava/lang/CharSequence;

    move-result-object v1

    if-eqz v1, :cond_1c

    invoke-interface {v1}, Ljava/lang/CharSequence;->toString()Ljava/lang/String;
    :try_end_40
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_40} :catch_2b

    move-result-object v0

    goto :goto_1c
.end method

.method private hostAllowed(Ljava/lang/String;)Z
    .registers 6

    .prologue
    const/4 v0, 0x0

    .line 979
    if-nez p1, :cond_4

    .line 981
    :goto_3
    return v0

    .line 980
    :cond_4
    sget-object v1, Lru/rci02/assistant/MainActivity;->API_HOSTS:[Ljava/lang/String;

    array-length v2, v1

    :goto_7
    if-ge v0, v2, :cond_16

    aget-object v3, v1, v0

    invoke-virtual {v3, p1}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_13

    const/4 v0, 0x1

    goto :goto_3

    :cond_13
    add-int/lit8 v0, v0, 0x1

    goto :goto_7

    .line 981
    :cond_16
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->customHosts()Ljava/util/Set;

    move-result-object v0

    invoke-virtual {p1}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v1

    invoke-interface {v0, v1}, Ljava/util/Set;->contains(Ljava/lang/Object;)Z

    move-result v0

    goto :goto_3
.end method

.method private httpCall(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V
    .registers 16

    .prologue
    .line 997
    iget-object v8, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v0, Lru/rci02/assistant/MainActivity$18;

    move-object v1, p0

    move-object v2, p3

    move-object v3, p1

    move v4, p6

    move-object v5, p2

    move-object v6, p4

    move-object v7, p5

    invoke-direct/range {v0 .. v7}, Lru/rci02/assistant/MainActivity$18;-><init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    invoke-interface {v8, v0}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 1048
    return-void
.end method

.method private importFolderFile(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 12

    .prologue
    .line 915
    iget-object v6, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v0, Lru/rci02/assistant/MainActivity$17;

    move-object v1, p0

    move-object v2, p2

    move-object v3, p1

    move-object v4, p3

    move-object v5, p4

    invoke-direct/range {v0 .. v5}, Lru/rci02/assistant/MainActivity$17;-><init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    invoke-interface {v6, v0}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 926
    return-void
.end method

.method private importUri(Landroid/net/Uri;Ljava/lang/String;Ljava/lang/String;)Lorg/json/JSONObject;
    .registers 16
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .prologue
    .line 502
    new-instance v3, Ljava/io/File;

    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v0

    const-string v1, "docs"

    invoke-direct {v3, v0, v1}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 503
    invoke-virtual {v3}, Ljava/io/File;->isDirectory()Z

    move-result v0

    if-nez v0, :cond_1f

    invoke-virtual {v3}, Ljava/io/File;->mkdirs()Z

    move-result v0

    if-nez v0, :cond_1f

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0441\u043e\u0437\u0434\u0430\u0442\u044c \u043a\u0430\u0442\u0430\u043b\u043e\u0433 \u0445\u0440\u0430\u043d\u0438\u043b\u0438\u0449\u0430"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 504
    :cond_1f
    if-eqz p3, :cond_31

    .line 505
    :goto_21
    const-string v0, "[A-Za-z0-9]{6,40}"

    invoke-virtual {p3, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_5e

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u041d\u0435\u043a\u043e\u0440\u0440\u0435\u043a\u0442\u043d\u044b\u0439 \u0434\u043e\u043a\u0443\u043c\u0435\u043d\u0442"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 504
    :cond_31
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v4

    const/16 v1, 0x24

    invoke-static {v4, v5, v1}, Ljava/lang/Long;->toString(JI)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-static {}, Ljava/lang/Math;->random()D

    move-result-wide v4

    const-wide v6, 0x4139a10000000000L    # 1679616.0

    mul-double/2addr v4, v6

    double-to-int v1, v4

    const/16 v2, 0x24

    invoke-static {v1, v2}, Ljava/lang/Integer;->toString(II)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p3

    goto :goto_21

    .line 506
    :cond_5e
    new-instance v6, Ljava/io/File;

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v0, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ".tmp"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {v6, v3, v0}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 508
    :try_start_76
    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    invoke-virtual {v0, p1}, Landroid/content/ContentResolver;->openInputStream(Landroid/net/Uri;)Ljava/io/InputStream;

    move-result-object v2

    .line 509
    if-nez v2, :cond_93

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u0424\u0430\u0439\u043b \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u0435\u043d"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_88
    .catchall {:try_start_76 .. :try_end_88} :catchall_88

    .line 531
    :catchall_88
    move-exception v0

    invoke-virtual {v6}, Ljava/io/File;->exists()Z

    move-result v1

    if-eqz v1, :cond_92

    invoke-virtual {v6}, Ljava/io/File;->delete()Z

    :cond_92
    throw v0

    .line 510
    :cond_93
    const-wide/16 v0, 0x0

    .line 511
    const/16 v4, 0x8

    :try_start_97
    new-array v7, v4, [B

    .line 512
    new-instance v8, Ljava/io/FileOutputStream;

    invoke-direct {v8, v6}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_9e
    .catchall {:try_start_97 .. :try_end_9e} :catchall_88

    .line 514
    const/high16 v4, 0x10000

    :try_start_a0
    new-array v9, v4, [B

    move-wide v4, v0

    .line 515
    :goto_a3
    invoke-virtual {v2, v9}, Ljava/io/InputStream;->read([B)I

    move-result v0

    if-lez v0, :cond_c2

    .line 516
    const-wide/16 v10, 0x0

    cmp-long v1, v4, v10

    if-nez v1, :cond_ba

    const/4 v1, 0x0

    const/4 v10, 0x0

    const/16 v11, 0x8

    invoke-static {v11, v0}, Ljava/lang/Math;->min(II)I

    move-result v11

    invoke-static {v9, v1, v7, v10, v11}, Ljava/lang/System;->arraycopy(Ljava/lang/Object;ILjava/lang/Object;II)V

    .line 517
    :cond_ba
    const/4 v1, 0x0

    invoke-virtual {v8, v9, v1, v0}, Ljava/io/OutputStream;->write([BII)V
    :try_end_be
    .catchall {:try_start_a0 .. :try_end_be} :catchall_114

    int-to-long v0, v0

    add-long/2addr v0, v4

    move-wide v4, v0

    goto :goto_a3

    .line 519
    :cond_c2
    :try_start_c2
    invoke-virtual {v8}, Ljava/io/OutputStream;->close()V
    :try_end_c5
    .catch Ljava/io/IOException; {:try_start_c2 .. :try_end_c5} :catch_1c9
    .catchall {:try_start_c2 .. :try_end_c5} :catchall_88

    :goto_c5
    :try_start_c5
    invoke-virtual {v2}, Ljava/io/InputStream;->close()V
    :try_end_c8
    .catch Ljava/io/IOException; {:try_start_c5 .. :try_end_c8} :catch_1cc
    .catchall {:try_start_c5 .. :try_end_c8} :catchall_88

    .line 520
    :goto_c8
    const/4 v2, 0x0

    const/4 v1, 0x0

    const/4 v0, 0x0

    .line 521
    const-wide/16 v8, 0x8

    cmp-long v8, v4, v8

    if-ltz v8, :cond_11c

    const/4 v8, 0x0

    :try_start_d2
    aget-byte v8, v7, v8

    const/16 v9, 0x25

    if-ne v8, v9, :cond_11c

    const/4 v8, 0x1

    aget-byte v8, v7, v8

    const/16 v9, 0x50

    if-ne v8, v9, :cond_11c

    const/4 v8, 0x2

    aget-byte v8, v7, v8

    const/16 v9, 0x44

    if-ne v8, v9, :cond_11c

    const/4 v8, 0x3

    aget-byte v8, v7, v8

    const/16 v9, 0x46

    if-ne v8, v9, :cond_11c

    const-string v2, "pdf"

    const-string v1, "pdf"

    const-string v0, "application/pdf"

    .line 524
    :cond_f3
    :goto_f3
    if-nez v2, :cond_16f

    new-instance v0, Ljava/io/IOException;

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "\u0424\u0430\u0439\u043b \u00ab"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, "\u00bb \u043d\u0435 \u044f\u0432\u043b\u044f\u0435\u0442\u0441\u044f PDF, JPG \u0438\u043b\u0438 PNG"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_114
    .catchall {:try_start_d2 .. :try_end_114} :catchall_88

    .line 519
    :catchall_114
    move-exception v0

    :try_start_115
    invoke-virtual {v8}, Ljava/io/OutputStream;->close()V
    :try_end_118
    .catch Ljava/io/IOException; {:try_start_115 .. :try_end_118} :catch_1cf
    .catchall {:try_start_115 .. :try_end_118} :catchall_88

    :goto_118
    :try_start_118
    invoke-virtual {v2}, Ljava/io/InputStream;->close()V
    :try_end_11b
    .catch Ljava/io/IOException; {:try_start_118 .. :try_end_11b} :catch_1d2
    .catchall {:try_start_118 .. :try_end_11b} :catchall_88

    :goto_11b
    :try_start_11b
    throw v0

    .line 522
    :cond_11c
    const-wide/16 v8, 0x8

    cmp-long v8, v4, v8

    if-ltz v8, :cond_144

    const/4 v8, 0x0

    aget-byte v8, v7, v8

    and-int/lit16 v8, v8, 0xff

    const/16 v9, 0xff

    if-ne v8, v9, :cond_144

    const/4 v8, 0x1

    aget-byte v8, v7, v8

    and-int/lit16 v8, v8, 0xff

    const/16 v9, 0xd8

    if-ne v8, v9, :cond_144

    const/4 v8, 0x2

    aget-byte v8, v7, v8

    and-int/lit16 v8, v8, 0xff

    const/16 v9, 0xff

    if-ne v8, v9, :cond_144

    const-string v2, "jpg"

    const-string v1, "image"

    const-string v0, "image/jpeg"

    goto :goto_f3

    .line 523
    :cond_144
    const-wide/16 v8, 0x8

    cmp-long v8, v4, v8

    if-ltz v8, :cond_f3

    const/4 v8, 0x0

    aget-byte v8, v7, v8

    and-int/lit16 v8, v8, 0xff

    const/16 v9, 0x89

    if-ne v8, v9, :cond_f3

    const/4 v8, 0x1

    aget-byte v8, v7, v8

    const/16 v9, 0x50

    if-ne v8, v9, :cond_f3

    const/4 v8, 0x2

    aget-byte v8, v7, v8

    const/16 v9, 0x4e

    if-ne v8, v9, :cond_f3

    const/4 v8, 0x3

    aget-byte v7, v7, v8

    const/16 v8, 0x47

    if-ne v7, v8, :cond_f3

    const-string v2, "png"

    const-string v1, "image"

    const-string v0, "image/png"

    goto :goto_f3

    .line 525
    :cond_16f
    invoke-static {v3, p3}, Lru/rci02/assistant/DocProvider;->deleteAll(Ljava/io/File;Ljava/lang/String;)V

    .line 526
    new-instance v7, Ljava/io/File;

    new-instance v8, Ljava/lang/StringBuilder;

    invoke-direct {v8}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v8, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v8

    const-string v9, "."

    invoke-virtual {v8, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v8

    invoke-virtual {v8, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v8

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    invoke-direct {v7, v3, v8}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 527
    invoke-virtual {v6, v7}, Ljava/io/File;->renameTo(Ljava/io/File;)Z

    move-result v3

    if-nez v3, :cond_19c

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0441\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c \u0444\u0430\u0439\u043b \u0432\u043e \u0432\u043d\u0443\u0442\u0440\u0435\u043d\u043d\u0435\u0435 \u0445\u0440\u0430\u043d\u0438\u043b\u0438\u0449\u0435"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 528
    :cond_19c
    new-instance v3, Lorg/json/JSONObject;

    invoke-direct {v3}, Lorg/json/JSONObject;-><init>()V

    .line 529
    const-string v7, "id"

    invoke-virtual {v3, v7, p3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v7, "name"

    invoke-virtual {v3, v7, p2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v7, "size"

    invoke-virtual {v3, v7, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v4, "kind"

    invoke-virtual {v3, v4, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "ext"

    invoke-virtual {v3, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "mime"

    invoke-virtual {v3, v1, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_1bf
    .catchall {:try_start_11b .. :try_end_1bf} :catchall_88

    .line 531
    invoke-virtual {v6}, Ljava/io/File;->exists()Z

    move-result v0

    if-eqz v0, :cond_1c8

    invoke-virtual {v6}, Ljava/io/File;->delete()Z

    .line 530
    :cond_1c8
    return-object v3

    .line 519
    :catch_1c9
    move-exception v0

    goto/16 :goto_c5

    :catch_1cc
    move-exception v0

    goto/16 :goto_c8

    :catch_1cf
    move-exception v1

    goto/16 :goto_118

    :catch_1d2
    move-exception v1

    goto/16 :goto_11b
.end method

.method private installed(Ljava/lang/String;)Z
    .registers 5

    .prologue
    const/4 v0, 0x0

    .line 967
    :try_start_1
    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v1

    const/4 v2, 0x0

    invoke-virtual {v1, p1, v2}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;
    :try_end_9
    .catch Landroid/content/pm/PackageManager$NameNotFoundException; {:try_start_1 .. :try_end_9} :catch_b

    const/4 v0, 0x1

    :goto_a
    return v0

    :catch_b
    move-exception v1

    goto :goto_a
.end method

.method private static isLoopback(Ljava/lang/String;)Z
    .registers 2

    .prologue
    .line 984
    if-eqz p0, :cond_14

    const-string v0, "127.0.0.1"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_12

    const-string v0, "localhost"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_12

    const-string v0, "(10\\.\\d{1,3}|192\\.168|172\\.(1[6-9]|2\\d|3[01]))\\.\\d{1,3}\\.\\d{1,3}"

    invoke-virtual {p0, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_14

    :cond_12
    const/4 v0, 0x1

    :goto_13
    return v0

    :cond_14
    const/4 v0, 0x0

    goto :goto_13
.end method

.method private js(Ljava/lang/String;)V
    .registers 3

    .prologue
    .line 278
    new-instance v0, Lru/rci02/assistant/MainActivity$3;

    invoke-direct {v0, p0, p1}, Lru/rci02/assistant/MainActivity$3;-><init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V

    invoke-virtual {p0, v0}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    .line 279
    return-void
.end method

.method private lastExit()Ljava/lang/String;
    .registers 9

    .prologue
    .line 1358
    new-instance v1, Lorg/json/JSONObject;

    invoke-direct {v1}, Lorg/json/JSONObject;-><init>()V

    .line 1360
    :try_start_5
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1e

    if-lt v0, v2, :cond_e3

    .line 1361
    const-string v0, "activity"

    invoke-virtual {p0, v0}, Lru/rci02/assistant/MainActivity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/ActivityManager;

    .line 1362
    const-class v2, Landroid/app/ActivityManager;

    const-string v3, "getHistoricalProcessExitReasons"

    const/4 v4, 0x3

    new-array v4, v4, [Ljava/lang/Class;

    const/4 v5, 0x0

    const-class v6, Ljava/lang/String;

    aput-object v6, v4, v5

    const/4 v5, 0x1

    sget-object v6, Ljava/lang/Integer;->TYPE:Ljava/lang/Class;

    aput-object v6, v4, v5

    const/4 v5, 0x2

    sget-object v6, Ljava/lang/Integer;->TYPE:Ljava/lang/Class;

    aput-object v6, v4, v5

    invoke-virtual {v2, v3, v4}, Ljava/lang/Class;->getMethod(Ljava/lang/String;[Ljava/lang/Class;)Ljava/lang/reflect/Method;

    move-result-object v2

    const/4 v3, 0x3

    new-array v3, v3, [Ljava/lang/Object;

    const/4 v4, 0x0

    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getPackageName()Ljava/lang/String;

    move-result-object v5

    aput-object v5, v3, v4

    const/4 v4, 0x1

    const/4 v5, 0x0

    invoke-static {v5}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v5

    aput-object v5, v3, v4

    const/4 v4, 0x2

    const/4 v5, 0x1

    invoke-static {v5}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v5

    aput-object v5, v3, v4

    invoke-virtual {v2, v0, v3}, Ljava/lang/reflect/Method;->invoke(Ljava/lang/Object;[Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/util/List;

    .line 1363
    if-eqz v0, :cond_e3

    invoke-interface {v0}, Ljava/util/List;->isEmpty()Z

    move-result v2

    if-nez v2, :cond_e3

    .line 1364
    const/4 v2, 0x0

    invoke-interface {v0, v2}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    move-result-object v3

    .line 1365
    const-string v4, "reason"

    const-string v0, "getReason"

    const/4 v5, 0x0

    new-array v5, v5, [Ljava/lang/Class;

    invoke-virtual {v3, v0, v5}, Ljava/lang/Class;->getMethod(Ljava/lang/String;[Ljava/lang/Class;)Ljava/lang/reflect/Method;

    move-result-object v0

    const/4 v5, 0x0

    new-array v5, v5, [Ljava/lang/Object;

    invoke-virtual {v0, v2, v5}, Ljava/lang/reflect/Method;->invoke(Ljava/lang/Object;[Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/lang/Integer;

    invoke-virtual {v0}, Ljava/lang/Integer;->intValue()I

    move-result v0

    invoke-virtual {v1, v4, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 1366
    const-string v4, "ts"

    const-string v0, "getTimestamp"

    const/4 v5, 0x0

    new-array v5, v5, [Ljava/lang/Class;

    invoke-virtual {v3, v0, v5}, Ljava/lang/Class;->getMethod(Ljava/lang/String;[Ljava/lang/Class;)Ljava/lang/reflect/Method;

    move-result-object v0

    const/4 v5, 0x0

    new-array v5, v5, [Ljava/lang/Object;

    invoke-virtual {v0, v2, v5}, Ljava/lang/reflect/Method;->invoke(Ljava/lang/Object;[Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/lang/Long;

    invoke-virtual {v0}, Ljava/lang/Long;->longValue()J

    move-result-wide v6

    invoke-virtual {v1, v4, v6, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 1367
    const-string v4, "importance"

    const-string v0, "getImportance"

    const/4 v5, 0x0

    new-array v5, v5, [Ljava/lang/Class;

    invoke-virtual {v3, v0, v5}, Ljava/lang/Class;->getMethod(Ljava/lang/String;[Ljava/lang/Class;)Ljava/lang/reflect/Method;

    move-result-object v0

    const/4 v5, 0x0

    new-array v5, v5, [Ljava/lang/Object;

    invoke-virtual {v0, v2, v5}, Ljava/lang/reflect/Method;->invoke(Ljava/lang/Object;[Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/lang/Integer;

    invoke-virtual {v0}, Ljava/lang/Integer;->intValue()I

    move-result v0

    invoke-virtual {v1, v4, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 1368
    const-string v0, "getDescription"

    const/4 v4, 0x0

    new-array v4, v4, [Ljava/lang/Class;

    invoke-virtual {v3, v0, v4}, Ljava/lang/Class;->getMethod(Ljava/lang/String;[Ljava/lang/Class;)Ljava/lang/reflect/Method;

    move-result-object v0

    const/4 v4, 0x0

    new-array v4, v4, [Ljava/lang/Object;

    invoke-virtual {v0, v2, v4}, Ljava/lang/reflect/Method;->invoke(Ljava/lang/Object;[Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v0

    const-string v4, "desc"

    if-nez v0, :cond_e8

    const-string v0, ""

    :goto_c5
    invoke-virtual {v1, v4, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1369
    const-string v4, "status"

    const-string v0, "getStatus"

    const/4 v5, 0x0

    new-array v5, v5, [Ljava/lang/Class;

    invoke-virtual {v3, v0, v5}, Ljava/lang/Class;->getMethod(Ljava/lang/String;[Ljava/lang/Class;)Ljava/lang/reflect/Method;

    move-result-object v0

    const/4 v3, 0x0

    new-array v3, v3, [Ljava/lang/Object;

    invoke-virtual {v0, v2, v3}, Ljava/lang/reflect/Method;->invoke(Ljava/lang/Object;[Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/lang/Integer;

    invoke-virtual {v0}, Ljava/lang/Integer;->intValue()I

    move-result v0

    invoke-virtual {v1, v4, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;
    :try_end_e3
    .catch Ljava/lang/Throwable; {:try_start_5 .. :try_end_e3} :catch_ed

    .line 1373
    :cond_e3
    :goto_e3
    invoke-virtual {v1}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0

    .line 1368
    :cond_e8
    :try_start_e8
    invoke-virtual {v0}, Ljava/lang/Object;->toString()Ljava/lang/String;
    :try_end_eb
    .catch Ljava/lang/Throwable; {:try_start_e8 .. :try_end_eb} :catch_ed

    move-result-object v0

    goto :goto_c5

    .line 1372
    :catch_ed
    move-exception v0

    goto :goto_e3
.end method

.method private listDir(Landroid/net/Uri;Ljava/lang/String;ILjava/lang/String;Lorg/json/JSONArray;)V
    .registers 14

    .prologue
    const/4 v6, 0x0

    const/4 v7, 0x4

    .line 875
    invoke-virtual {p5}, Lorg/json/JSONArray;->length()I

    move-result v0

    const/16 v1, 0x3e8

    if-lt v0, v1, :cond_b

    .line 895
    :cond_a
    :goto_a
    return-void

    .line 876
    :cond_b
    invoke-static {p1, p2}, Landroid/provider/DocumentsContract;->buildChildDocumentsUriUsingTree(Landroid/net/Uri;Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v1

    .line 879
    :try_start_f
    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    const/4 v2, 0x5

    new-array v2, v2, [Ljava/lang/String;

    const/4 v3, 0x0

    const-string v4, "document_id"

    aput-object v4, v2, v3

    const/4 v3, 0x1

    const-string v4, "_display_name"

    aput-object v4, v2, v3

    const/4 v3, 0x2

    const-string v4, "mime_type"

    aput-object v4, v2, v3

    const/4 v3, 0x3

    const-string v4, "_size"

    aput-object v4, v2, v3

    const/4 v3, 0x4

    const-string v4, "last_modified"

    aput-object v4, v2, v3

    const/4 v3, 0x0

    const/4 v4, 0x0

    const/4 v5, 0x0

    invoke-virtual/range {v0 .. v5}, Landroid/content/ContentResolver;->query(Landroid/net/Uri;[Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/lang/String;)Landroid/database/Cursor;
    :try_end_35
    .catch Ljava/lang/Exception; {:try_start_f .. :try_end_35} :catch_fe
    .catchall {:try_start_f .. :try_end_35} :catchall_e2

    move-result-object v6

    .line 881
    if-nez v6, :cond_3e

    .line 894
    if-eqz v6, :cond_a

    invoke-interface {v6}, Landroid/database/Cursor;->close()V

    goto :goto_a

    .line 882
    :cond_3e
    :goto_3e
    :try_start_3e
    invoke-interface {v6}, Landroid/database/Cursor;->moveToNext()Z

    move-result v0

    if-eqz v0, :cond_f0

    invoke-virtual {p5}, Lorg/json/JSONArray;->length()I

    move-result v0

    const/16 v1, 0x3e8

    if-ge v0, v1, :cond_f0

    .line 883
    const/4 v0, 0x0

    invoke-interface {v6, v0}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;

    move-result-object v2

    const/4 v0, 0x1

    invoke-interface {v6, v0}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;

    move-result-object v0

    const/4 v1, 0x2

    invoke-interface {v6, v1}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;

    move-result-object v1

    .line 884
    const-string v3, "vnd.android.document/directory"

    invoke-virtual {v3, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_96

    .line 885
    if-ge p3, v7, :cond_3e

    add-int/lit8 v3, p3, 0x1

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, p4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, "/"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    move-object v0, p0

    move-object v1, p1

    move-object v5, p5

    invoke-direct/range {v0 .. v5}, Lru/rci02/assistant/MainActivity;->listDir(Landroid/net/Uri;Ljava/lang/String;ILjava/lang/String;Lorg/json/JSONArray;)V
    :try_end_84
    .catch Ljava/lang/Exception; {:try_start_3e .. :try_end_84} :catch_85
    .catchall {:try_start_3e .. :try_end_84} :catchall_e2

    goto :goto_3e

    .line 892
    :catch_85
    move-exception v0

    move-object v1, v6

    .line 893
    :goto_87
    :try_start_87
    instance-of v2, v0, Ljava/lang/SecurityException;

    if-eqz v2, :cond_f7

    check-cast v0, Ljava/lang/SecurityException;

    throw v0
    :try_end_8e
    .catchall {:try_start_87 .. :try_end_8e} :catchall_8e

    .line 894
    :catchall_8e
    move-exception v0

    move-object v6, v1

    :goto_90
    if-eqz v6, :cond_95

    invoke-interface {v6}, Landroid/database/Cursor;->close()V

    :cond_95
    throw v0

    .line 886
    :cond_96
    :try_start_96
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->wanted(Ljava/lang/String;Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_3e

    .line 887
    new-instance v3, Lorg/json/JSONObject;

    invoke-direct {v3}, Lorg/json/JSONObject;-><init>()V

    .line 888
    const-string v1, "key"

    invoke-virtual {v3, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "name"

    invoke-virtual {v3, v1, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "path"

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v2, p4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v3, v1, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "size"

    const/4 v0, 0x3

    invoke-interface {v6, v0}, Landroid/database/Cursor;->isNull(I)Z

    move-result v0

    if-eqz v0, :cond_e4

    const-wide/16 v0, 0x0

    :goto_cc
    invoke-virtual {v3, v2, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v2, "mod"

    const/4 v0, 0x4

    invoke-interface {v6, v0}, Landroid/database/Cursor;->isNull(I)Z

    move-result v0

    if-eqz v0, :cond_ea

    const-wide/16 v0, 0x0

    :goto_da
    invoke-virtual {v3, v2, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 889
    invoke-virtual {p5, v3}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto/16 :goto_3e

    .line 894
    :catchall_e2
    move-exception v0

    goto :goto_90

    .line 888
    :cond_e4
    const/4 v0, 0x3

    invoke-interface {v6, v0}, Landroid/database/Cursor;->getLong(I)J

    move-result-wide v0

    goto :goto_cc

    :cond_ea
    const/4 v0, 0x4

    invoke-interface {v6, v0}, Landroid/database/Cursor;->getLong(I)J
    :try_end_ee
    .catch Ljava/lang/Exception; {:try_start_96 .. :try_end_ee} :catch_85
    .catchall {:try_start_96 .. :try_end_ee} :catchall_e2

    move-result-wide v0

    goto :goto_da

    .line 894
    :cond_f0
    if-eqz v6, :cond_a

    invoke-interface {v6}, Landroid/database/Cursor;->close()V

    goto/16 :goto_a

    :cond_f7
    if-eqz v1, :cond_a

    invoke-interface {v1}, Landroid/database/Cursor;->close()V

    goto/16 :goto_a

    .line 892
    :catch_fe
    move-exception v0

    move-object v1, v6

    goto :goto_87
.end method

.method private static mime(Ljava/lang/String;)Ljava/lang/String;
    .registers 3

    .prologue
    .line 189
    invoke-virtual {p0}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v0

    .line 190
    const-string v1, ".html"

    invoke-virtual {v0, v1}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_f

    const-string v0, "text/html"

    .line 200
    :goto_e
    return-object v0

    .line 191
    :cond_f
    const-string v1, ".js"

    invoke-virtual {v0, v1}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_1a

    const-string v0, "text/javascript"

    goto :goto_e

    .line 192
    :cond_1a
    const-string v1, ".css"

    invoke-virtual {v0, v1}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_25

    const-string v0, "text/css"

    goto :goto_e

    .line 193
    :cond_25
    const-string v1, ".json"

    invoke-virtual {v0, v1}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_30

    const-string v0, "application/json"

    goto :goto_e

    .line 194
    :cond_30
    const-string v1, ".wasm"

    invoke-virtual {v0, v1}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_3b

    const-string v0, "application/wasm"

    goto :goto_e

    .line 195
    :cond_3b
    const-string v1, ".png"

    invoke-virtual {v0, v1}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_46

    const-string v0, "image/png"

    goto :goto_e

    .line 196
    :cond_46
    const-string v1, ".jpg"

    invoke-virtual {v0, v1}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_56

    const-string v1, ".jpeg"

    invoke-virtual {v0, v1}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_59

    :cond_56
    const-string v0, "image/jpeg"

    goto :goto_e

    .line 197
    :cond_59
    const-string v1, ".svg"

    invoke-virtual {v0, v1}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_64

    const-string v0, "image/svg+xml"

    goto :goto_e

    .line 198
    :cond_64
    const-string v1, ".txt"

    invoke-virtual {v0, v1}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_6f

    const-string v0, "text/plain"

    goto :goto_e

    .line 199
    :cond_6f
    const-string v1, ".pdf"

    invoke-virtual {v0, v1}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_7a

    const-string v0, "application/pdf"

    goto :goto_e

    .line 200
    :cond_7a
    const-string v0, "application/octet-stream"

    goto :goto_e
.end method

.method private notifyDone(Ljava/lang/String;Ljava/lang/String;)V
    .registers 10

    .prologue
    .line 1397
    iget-boolean v0, p0, Lru/rci02/assistant/MainActivity;->resumed:Z

    if-eqz v0, :cond_5

    .line 1399
    :goto_4
    return-void

    .line 1398
    :cond_5
    const/16 v1, 0x2a

    const-string v2, "rci02_done"

    const-string v3, "\u041e\u0442\u0432\u0435\u0442 \u0433\u043e\u0442\u043e\u0432"

    const/4 v4, 0x3

    if-nez p1, :cond_19

    const-string v5, "RCi02"

    :goto_10
    if-nez p2, :cond_1b

    const-string v6, ""

    :goto_14
    move-object v0, p0

    invoke-static/range {v0 .. v6}, Lru/rci02/assistant/Notif;->post(Landroid/content/Context;ILjava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/lang/String;)V

    goto :goto_4

    :cond_19
    move-object v5, p1

    goto :goto_10

    :cond_1b
    move-object v6, p2

    goto :goto_14
.end method

.method private openAppSettings()Z
    .registers 5

    .prologue
    .line 1378
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.settings.APPLICATION_DETAILS_SETTINGS"

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "package:"

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getPackageName()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-static {v2}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2

    invoke-direct {v0, v1, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    .line 1379
    const/high16 v1, 0x10000000

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 1380
    invoke-virtual {p0, v0}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V
    :try_end_2a
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_2a} :catch_2c

    .line 1381
    const/4 v0, 0x1

    .line 1382
    :goto_2b
    return v0

    :catch_2c
    move-exception v0

    const/4 v0, 0x0

    goto :goto_2b
.end method

.method private openExternal(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;)Ljava/lang/String;
    .registers 13

    .prologue
    .line 932
    :try_start_0
    new-instance v3, Lorg/json/JSONObject;

    invoke-direct {v3}, Lorg/json/JSONObject;-><init>()V

    .line 933
    const-string v0, "[A-Za-z0-9]{6,40}"

    invoke-virtual {p1, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_1f

    const-string v0, "ok"

    const/4 v1, 0x0

    invoke-virtual {v3, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v0, "note"

    const-string v1, "\u041d\u0435\u043a\u043e\u0440\u0440\u0435\u043a\u0442\u043d\u044b\u0439 \u0434\u043e\u043a\u0443\u043c\u0435\u043d\u0442"

    invoke-virtual {v3, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v3}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    .line 962
    :goto_1e
    return-object v0

    .line 934
    :cond_1f
    new-instance v0, Ljava/io/File;

    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "docs"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-static {v0, p1}, Lru/rci02/assistant/DocProvider;->find(Ljava/io/File;Ljava/lang/String;)Ljava/io/File;

    move-result-object v0

    .line 935
    if-nez v0, :cond_42

    const-string v0, "ok"

    const/4 v1, 0x0

    invoke-virtual {v3, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v0, "note"

    const-string v1, "\u0424\u0430\u0439\u043b \u0434\u043e\u043a\u0443\u043c\u0435\u043d\u0442\u0430 \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d"

    invoke-virtual {v3, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v3}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    goto :goto_1e

    .line 936
    :cond_42
    invoke-virtual {v0}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v0

    const/16 v2, 0x2e

    invoke-virtual {v0, v2}, Ljava/lang/String;->lastIndexOf(I)I

    move-result v0

    add-int/lit8 v0, v0, 0x1

    invoke-virtual {v1, v0}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v4

    .line 937
    const-string v0, "pdf"

    invoke-virtual {v0, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_b4

    const-string v0, "application/pdf"

    move-object v2, v0

    .line 939
    :goto_61
    if-eqz p4, :cond_1fa

    invoke-direct {p0, p4}, Lru/rci02/assistant/MainActivity;->installed(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_1fa

    .line 940
    const-string v0, "com.flyersoft.moonreader"

    invoke-virtual {v0, p4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_c4

    const-string v0, "com.flyersoft.moonreaderp"

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->installed(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_c4

    const-string p4, "com.flyersoft.moonreaderp"

    move-object v1, p4

    .line 943
    :goto_7c
    if-eqz v1, :cond_d8

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v0

    if-lez v0, :cond_d8

    invoke-direct {p0, v1}, Lru/rci02/assistant/MainActivity;->installed(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_d8

    .line 944
    const-string v0, "ok"

    const/4 v2, 0x0

    invoke-virtual {v3, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v0, "note"

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "\u041f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u0435 "

    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, " \u043d\u0435 \u0443\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d\u043e"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v3, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v3}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    goto/16 :goto_1e

    .line 937
    :cond_b4
    const-string v0, "jpg"

    invoke-virtual {v0, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_c0

    const-string v0, "image/jpeg"

    move-object v2, v0

    goto :goto_61

    :cond_c0
    const-string v0, "image/png"

    move-object v2, v0

    goto :goto_61

    .line 941
    :cond_c4
    const-string v0, "com.flyersoft.moonreaderp"

    invoke-virtual {v0, p4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_1fa

    const-string v0, "com.flyersoft.moonreader"

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->installed(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_1fa

    const-string p4, "com.flyersoft.moonreader"

    move-object v1, p4

    goto :goto_7c

    .line 946
    :cond_d8
    if-nez p2, :cond_dc

    const-string p2, "document.pdf"

    :cond_dc
    const-string v0, "[^\\p{L}\\p{N}._ -]"

    const-string v5, "_"

    invoke-virtual {p2, v0, v5}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 947
    invoke-virtual {v0}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v5

    new-instance v6, Ljava/lang/StringBuilder;

    invoke-direct {v6}, Ljava/lang/StringBuilder;-><init>()V

    const-string v7, "."

    invoke-virtual {v6, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v5, v6}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v5

    if-nez v5, :cond_118

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v5, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v5, "."

    invoke-virtual {v0, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    .line 948
    :cond_118
    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "content://ru.rci02.assistant.docs/d/"

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    const-string v5, "/"

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-static {v0}, Landroid/net/Uri;->encode(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v0

    .line 949
    new-instance v4, Landroid/content/Intent;

    const-string v5, "android.intent.action.VIEW"

    invoke-direct {v4, v5}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 950
    invoke-virtual {v4, v0, v2}, Landroid/content/Intent;->setDataAndType(Landroid/net/Uri;Ljava/lang/String;)Landroid/content/Intent;

    .line 951
    const v2, 0x10000001

    invoke-virtual {v4, v2}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 952
    const-string v2, "pdf"

    invoke-static {v2, v0}, Landroid/content/ClipData;->newRawUri(Ljava/lang/CharSequence;Landroid/net/Uri;)Landroid/content/ClipData;

    move-result-object v0

    invoke-virtual {v4, v0}, Landroid/content/Intent;->setClipData(Landroid/content/ClipData;)V

    .line 953
    if-eqz v1, :cond_161

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v0

    if-lez v0, :cond_161

    invoke-virtual {v4, v1}, Landroid/content/Intent;->setPackage(Ljava/lang/String;)Landroid/content/Intent;

    .line 954
    :cond_161
    invoke-virtual {p0, v4}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V

    .line 955
    const-string v0, "ok"

    const/4 v2, 0x1

    invoke-virtual {v3, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    .line 956
    const-string v2, "via"

    if-nez v1, :cond_1c2

    const-string v0, ""

    :goto_170
    invoke-virtual {v3, v2, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 957
    const-string v2, "note"

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "\u0424\u0430\u0439\u043b \u043f\u0435\u0440\u0435\u0434\u0430\u043d \u0432\u043e \u0432\u043d\u0435\u0448\u043d\u0438\u0439 \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u0449\u0438\u043a"

    invoke-virtual {v0, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    if-eqz v1, :cond_1c4

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v0

    if-lez v0, :cond_1c4

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, " ("

    invoke-virtual {v0, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ")"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    :goto_1a1
    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ". \u041f\u0435\u0440\u0435\u0445\u043e\u0434 \u043d\u0430 \u0441\u0442\u0440\u0430\u043d\u0438\u0446\u0443 "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, " \u044d\u0442\u0438\u043c \u0441\u043f\u043e\u0441\u043e\u0431\u043e\u043c \u043d\u0435 \u043f\u043e\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442\u0441\u044f: \u043e\u0442\u043a\u0440\u043e\u0439\u0442\u0435 \u0435\u0451 \u0432\u0440\u0443\u0447\u043d\u0443\u044e."

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v3, v2, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 959
    invoke-virtual {v3}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    goto/16 :goto_1e

    :cond_1c2
    move-object v0, v1

    .line 956
    goto :goto_170

    .line 957
    :cond_1c4
    const-string v0, ""
    :try_end_1c6
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_1c6} :catch_1c7

    goto :goto_1a1

    .line 960
    :catch_1c7
    move-exception v0

    .line 961
    :try_start_1c8
    new-instance v1, Lorg/json/JSONObject;

    invoke-direct {v1}, Lorg/json/JSONObject;-><init>()V

    const-string v2, "ok"

    const/4 v3, 0x0

    invoke-virtual {v1, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v2, "note"

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u0432\u043d\u0435\u0448\u043d\u0438\u0439 \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u0449\u0438\u043a: "

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v2, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v1}, Lorg/json/JSONObject;->toString()Ljava/lang/String;
    :try_end_1f2
    .catch Ljava/lang/Exception; {:try_start_1c8 .. :try_end_1f2} :catch_1f5

    move-result-object v0

    goto/16 :goto_1e

    .line 962
    :catch_1f5
    move-exception v0

    const-string v0, "{\"ok\":false}"

    goto/16 :goto_1e

    :cond_1fa
    move-object v1, p4

    goto/16 :goto_7c
.end method

.method private processPhoto(Ljava/io/File;)Lorg/json/JSONObject;
    .registers 13
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .prologue
    const/16 v2, 0x5a

    const/4 v1, 0x0

    const/high16 v10, 0x3f800000    # 1.0f

    const/4 v6, 0x1

    .line 569
    invoke-virtual {p1}, Ljava/io/File;->isFile()Z

    move-result v0

    if-eqz v0, :cond_16

    invoke-virtual {p1}, Ljava/io/File;->length()J

    move-result-wide v4

    const-wide/16 v8, 0x64

    cmp-long v0, v4, v8

    if-gez v0, :cond_1e

    :cond_16
    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u0421\u043d\u0438\u043c\u043e\u043a \u043d\u0435 \u043f\u043e\u043b\u0443\u0447\u0435\u043d"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 570
    :cond_1e
    new-instance v0, Landroid/graphics/BitmapFactory$Options;

    invoke-direct {v0}, Landroid/graphics/BitmapFactory$Options;-><init>()V

    .line 571
    iput-boolean v6, v0, Landroid/graphics/BitmapFactory$Options;->inJustDecodeBounds:Z

    .line 572
    invoke-virtual {p1}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v3

    invoke-static {v3, v0}, Landroid/graphics/BitmapFactory;->decodeFile(Ljava/lang/String;Landroid/graphics/BitmapFactory$Options;)Landroid/graphics/Bitmap;

    .line 573
    iget v3, v0, Landroid/graphics/BitmapFactory$Options;->outWidth:I

    if-lez v3, :cond_34

    iget v3, v0, Landroid/graphics/BitmapFactory$Options;->outHeight:I

    if-gtz v3, :cond_3c

    :cond_34
    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u0424\u0430\u0439\u043b \u043d\u0435 \u044f\u0432\u043b\u044f\u0435\u0442\u0441\u044f \u0438\u0437\u043e\u0431\u0440\u0430\u0436\u0435\u043d\u0438\u0435\u043c"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 574
    :cond_3c
    iget v3, v0, Landroid/graphics/BitmapFactory$Options;->outWidth:I

    iget v0, v0, Landroid/graphics/BitmapFactory$Options;->outHeight:I

    invoke-static {v3, v0}, Ljava/lang/Math;->max(II)I

    move-result v3

    move v0, v6

    .line 575
    :goto_45
    mul-int/lit8 v4, v0, 0x2

    div-int v4, v3, v4

    const/16 v5, 0xa28

    if-lt v4, v5, :cond_50

    mul-int/lit8 v0, v0, 0x2

    goto :goto_45

    .line 576
    :cond_50
    new-instance v3, Landroid/graphics/BitmapFactory$Options;

    invoke-direct {v3}, Landroid/graphics/BitmapFactory$Options;-><init>()V

    .line 577
    iput v0, v3, Landroid/graphics/BitmapFactory$Options;->inSampleSize:I

    .line 578
    invoke-virtual {p1}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0, v3}, Landroid/graphics/BitmapFactory;->decodeFile(Ljava/lang/String;Landroid/graphics/BitmapFactory$Options;)Landroid/graphics/Bitmap;

    move-result-object v0

    .line 579
    if-nez v0, :cond_69

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043f\u0440\u043e\u0447\u0438\u0442\u0430\u0442\u044c \u0438\u0437\u043e\u0431\u0440\u0430\u0436\u0435\u043d\u0438\u0435"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 582
    :cond_69
    :try_start_69
    new-instance v3, Landroid/media/ExifInterface;

    invoke-virtual {p1}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v4

    invoke-direct {v3, v4}, Landroid/media/ExifInterface;-><init>(Ljava/lang/String;)V

    const-string v4, "Orientation"

    const/4 v5, 0x1

    invoke-virtual {v3, v4, v5}, Landroid/media/ExifInterface;->getAttributeInt(Ljava/lang/String;I)I
    :try_end_78
    .catch Ljava/lang/Exception; {:try_start_69 .. :try_end_78} :catch_115

    move-result v3

    .line 583
    const/4 v4, 0x6

    if-ne v3, v4, :cond_106

    :goto_7c
    move v7, v2

    .line 585
    :goto_7d
    const v2, 0x45228000    # 2600.0f

    invoke-virtual {v0}, Landroid/graphics/Bitmap;->getWidth()I

    move-result v3

    invoke-virtual {v0}, Landroid/graphics/Bitmap;->getHeight()I

    move-result v4

    invoke-static {v3, v4}, Ljava/lang/Math;->max(II)I

    move-result v3

    int-to-float v3, v3

    div-float/2addr v2, v3

    invoke-static {v10, v2}, Ljava/lang/Math;->min(FF)F

    move-result v2

    .line 586
    if-nez v7, :cond_98

    cmpg-float v3, v2, v10

    if-gez v3, :cond_bd

    .line 587
    :cond_98
    new-instance v5, Landroid/graphics/Matrix;

    invoke-direct {v5}, Landroid/graphics/Matrix;-><init>()V

    .line 588
    if-eqz v7, :cond_a3

    int-to-float v3, v7

    invoke-virtual {v5, v3}, Landroid/graphics/Matrix;->postRotate(F)Z

    .line 589
    :cond_a3
    cmpg-float v3, v2, v10

    if-gez v3, :cond_aa

    invoke-virtual {v5, v2, v2}, Landroid/graphics/Matrix;->postScale(FF)Z

    .line 590
    :cond_aa
    invoke-virtual {v0}, Landroid/graphics/Bitmap;->getWidth()I

    move-result v3

    invoke-virtual {v0}, Landroid/graphics/Bitmap;->getHeight()I

    move-result v4

    move v2, v1

    invoke-static/range {v0 .. v6}, Landroid/graphics/Bitmap;->createBitmap(Landroid/graphics/Bitmap;IIIILandroid/graphics/Matrix;Z)Landroid/graphics/Bitmap;

    move-result-object v1

    .line 591
    if-eq v1, v0, :cond_bd

    invoke-virtual {v0}, Landroid/graphics/Bitmap;->recycle()V

    move-object v0, v1

    .line 593
    :cond_bd
    new-instance v1, Ljava/io/File;

    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->camDir()Ljava/io/File;

    move-result-object v2

    const-string v3, "last.jpg"

    invoke-direct {v1, v2, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 594
    new-instance v2, Ljava/io/FileOutputStream;

    invoke-direct {v2, v1}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V

    .line 595
    :try_start_cd
    sget-object v3, Landroid/graphics/Bitmap$CompressFormat;->JPEG:Landroid/graphics/Bitmap$CompressFormat;

    const/16 v4, 0x5a

    invoke-virtual {v0, v3, v4, v2}, Landroid/graphics/Bitmap;->compress(Landroid/graphics/Bitmap$CompressFormat;ILjava/io/OutputStream;)Z

    invoke-virtual {v2}, Ljava/io/OutputStream;->flush()V
    :try_end_d7
    .catchall {:try_start_cd .. :try_end_d7} :catchall_119

    invoke-virtual {v2}, Ljava/io/OutputStream;->close()V

    .line 596
    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2}, Lorg/json/JSONObject;-><init>()V

    const-string v3, "w"

    invoke-virtual {v0}, Landroid/graphics/Bitmap;->getWidth()I

    move-result v4

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v3, "h"

    invoke-virtual {v0}, Landroid/graphics/Bitmap;->getHeight()I

    move-result v4

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v3, "size"

    invoke-virtual {v1}, Ljava/io/File;->length()J

    move-result-wide v4

    invoke-virtual {v2, v3, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v1, "rot"

    invoke-virtual {v2, v1, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 597
    invoke-virtual {v0}, Landroid/graphics/Bitmap;->recycle()V

    invoke-virtual {p1}, Ljava/io/File;->delete()Z

    .line 598
    return-object v2

    .line 583
    :cond_106
    const/4 v2, 0x3

    if-ne v3, v2, :cond_10d

    const/16 v2, 0xb4

    goto/16 :goto_7c

    :cond_10d
    const/16 v2, 0x8

    if-ne v3, v2, :cond_11e

    const/16 v2, 0x10e

    goto/16 :goto_7c

    .line 584
    :catch_115
    move-exception v2

    move v7, v1

    goto/16 :goto_7d

    .line 595
    :catchall_119
    move-exception v0

    invoke-virtual {v2}, Ljava/io/OutputStream;->close()V

    throw v0

    :cond_11e
    move v2, v1

    goto/16 :goto_7c
.end method

.method private static q(Ljava/lang/String;)Ljava/lang/String;
    .registers 2

    .prologue
    .line 280
    if-nez p0, :cond_4

    const-string p0, ""

    :cond_4
    invoke-static {p0}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method private readTextUri(Ljava/lang/String;Landroid/net/Uri;)V
    .registers 5

    .prologue
    .line 707
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lru/rci02/assistant/MainActivity$11;

    invoke-direct {v1, p0, p2, p1}, Lru/rci02/assistant/MainActivity$11;-><init>(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;Ljava/lang/String;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 721
    return-void
.end method

.method private result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 6

    .prologue
    .line 898
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "window.__native.onResult("

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-static {p1}, Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ","

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-static {p2}, Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ","

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-static {p3}, Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ")"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    .line 899
    return-void
.end method

.method private saveFileAs(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 9

    .prologue
    .line 331
    const/4 v0, 0x0

    :try_start_1
    invoke-static {p4, v0}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object v0

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->pendingSave:[B

    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->pendingSaveReq:Ljava/lang/String;

    .line 332
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.CREATE_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 333
    const-string v1, "android.intent.category.OPENABLE"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    invoke-virtual {v0, p3}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "android.intent.extra.TITLE"

    invoke-virtual {v0, v1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 334
    const/16 v1, 0x3eb

    invoke-virtual {p0, v0, v1}, Lru/rci02/assistant/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_22
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_22} :catch_23

    .line 336
    :goto_22
    return-void

    .line 335
    :catch_23
    move-exception v0

    const/4 v1, 0x0

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->pendingSave:[B

    const-string v1, ""

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u0432\u044b\u0431\u043e\u0440 \u043c\u0435\u0441\u0442\u0430 \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u0438\u044f: "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, p1, v1, v0}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_22
.end method

.method private saveToDocuments(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 12

    .prologue
    .line 293
    iget-object v6, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v0, Lru/rci02/assistant/MainActivity$4;

    move-object v1, p0

    move-object v2, p1

    move-object v3, p4

    move-object v4, p2

    move-object v5, p3

    invoke-direct/range {v0 .. v5}, Lru/rci02/assistant/MainActivity$4;-><init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    invoke-interface {v6, v0}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 326
    return-void
.end method

.method private scanFolder(Ljava/lang/String;Ljava/lang/String;)V
    .registers 5

    .prologue
    .line 902
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lru/rci02/assistant/MainActivity$16;

    invoke-direct {v1, p0, p1, p2}, Lru/rci02/assistant/MainActivity$16;-><init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 912
    return-void
.end method

.method private serve(Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    .registers 11

    .prologue
    const/4 v2, 0x0

    const/16 v8, 0x194

    const/16 v4, 0x193

    .line 204
    invoke-interface {p1}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object v0

    .line 205
    const-string v1, "https"

    invoke-virtual {v0}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v1, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_21

    const-string v1, "app.local"

    invoke-virtual {v0}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v1, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_2a

    .line 206
    :cond_21
    const-string v0, "Forbidden"

    const-string v1, "blocked"

    invoke-direct {p0, v4, v0, v1}, Lru/rci02/assistant/MainActivity;->text(ILjava/lang/String;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;

    move-result-object v0

    .line 225
    :goto_29
    return-object v0

    .line 208
    :cond_2a
    invoke-virtual {v0}, Landroid/net/Uri;->getPath()Ljava/lang/String;

    move-result-object v1

    if-nez v1, :cond_56

    const-string v0, "/"

    .line 210
    :goto_32
    :try_start_32
    const-string v1, "/cam/last.jpg"

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_83

    .line 211
    new-instance v7, Ljava/io/File;

    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->camDir()Ljava/io/File;

    move-result-object v0

    const-string v1, "last.jpg"

    invoke-direct {v7, v0, v1}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 212
    invoke-virtual {v7}, Ljava/io/File;->isFile()Z

    move-result v0

    if-nez v0, :cond_5b

    const/16 v0, 0x194

    const-string v1, "Not Found"

    const-string v2, "no photo"

    invoke-direct {p0, v0, v1, v2}, Lru/rci02/assistant/MainActivity;->text(ILjava/lang/String;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;
    :try_end_54
    .catch Ljava/io/IOException; {:try_start_32 .. :try_end_54} :catch_79

    move-result-object v0

    goto :goto_29

    .line 208
    :cond_56
    invoke-virtual {v0}, Landroid/net/Uri;->getPath()Ljava/lang/String;

    move-result-object v0

    goto :goto_32

    .line 213
    :cond_5b
    :try_start_5b
    new-instance v5, Ljava/util/HashMap;

    invoke-direct {v5}, Ljava/util/HashMap;-><init>()V

    const-string v0, "Cache-Control"

    const-string v1, "no-store"

    invoke-virtual {v5, v0, v1}, Ljava/util/HashMap;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 214
    new-instance v0, Landroid/webkit/WebResourceResponse;

    const-string v1, "image/jpeg"

    const/4 v2, 0x0

    const/16 v3, 0xc8

    const-string v4, "OK"

    new-instance v6, Ljava/io/FileInputStream;

    invoke-direct {v6, v7}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V

    invoke-direct/range {v0 .. v6}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V
    :try_end_78
    .catch Ljava/io/IOException; {:try_start_5b .. :try_end_78} :catch_79

    goto :goto_29

    .line 224
    :catch_79
    move-exception v0

    .line 225
    const-string v0, "Not Found"

    const-string v1, "not found"

    invoke-direct {p0, v8, v0, v1}, Lru/rci02/assistant/MainActivity;->text(ILjava/lang/String;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;

    move-result-object v0

    goto :goto_29

    .line 216
    :cond_83
    :try_start_83
    const-string v1, "/docs/"

    invoke-virtual {v0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_95

    const/4 v1, 0x6

    invoke-virtual {v0, v1}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0, p1}, Lru/rci02/assistant/MainActivity;->serveDoc(Ljava/lang/String;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;

    move-result-object v0

    goto :goto_29

    .line 217
    :cond_95
    const-string v1, "/"

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_9f

    const-string v0, "/index.html"

    .line 218
    :cond_9f
    const-string v1, ".."

    invoke-virtual {v0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v1

    if-eqz v1, :cond_b3

    const/16 v0, 0x193

    const-string v1, "Forbidden"

    const-string v2, "bad path"

    invoke-direct {p0, v0, v1, v2}, Lru/rci02/assistant/MainActivity;->text(ILjava/lang/String;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;

    move-result-object v0

    goto/16 :goto_29

    .line 219
    :cond_b3
    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getAssets()Landroid/content/res/AssetManager;

    move-result-object v1

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "www"

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v1, v3}, Landroid/content/res/AssetManager;->open(Ljava/lang/String;)Ljava/io/InputStream;

    move-result-object v6

    .line 220
    new-instance v5, Ljava/util/HashMap;

    invoke-direct {v5}, Ljava/util/HashMap;-><init>()V

    .line 221
    const-string v1, "Cache-Control"

    const-string v3, "no-store"

    invoke-interface {v5, v1, v3}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 222
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->mime(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 223
    new-instance v0, Landroid/webkit/WebResourceResponse;

    const-string v3, "text/"

    invoke-virtual {v1, v3}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v3

    if-nez v3, :cond_f0

    const-string v3, "json"

    invoke-virtual {v1, v3}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_f2

    :cond_f0
    const-string v2, "utf-8"

    :cond_f2
    const/16 v3, 0xc8

    const-string v4, "OK"

    invoke-direct/range {v0 .. v6}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V
    :try_end_f9
    .catch Ljava/io/IOException; {:try_start_83 .. :try_end_f9} :catch_79

    goto/16 :goto_29
.end method

.method private serveDoc(Ljava/lang/String;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    .registers 23
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .prologue
    .line 230
    const-string v2, "[A-Za-z0-9]{6,40}\\.(pdf|jpg|png)"

    move-object/from16 v0, p1

    invoke-virtual {v0, v2}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_17

    const/16 v2, 0x193

    const-string v3, "Forbidden"

    const-string v4, "bad doc"

    move-object/from16 v0, p0

    invoke-direct {v0, v2, v3, v4}, Lru/rci02/assistant/MainActivity;->text(ILjava/lang/String;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;

    move-result-object v2

    .line 259
    :goto_16
    return-object v2

    .line 231
    :cond_17
    invoke-static/range {p1 .. p1}, Lru/rci02/assistant/MainActivity;->mime(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    .line 232
    new-instance v14, Ljava/io/File;

    new-instance v2, Ljava/io/File;

    invoke-virtual/range {p0 .. p0}, Lru/rci02/assistant/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v4

    const-string v5, "docs"

    invoke-direct {v2, v4, v5}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    move-object/from16 v0, p1

    invoke-direct {v14, v2, v0}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 233
    invoke-virtual {v14}, Ljava/io/File;->isFile()Z

    move-result v2

    if-nez v2, :cond_40

    const/16 v2, 0x194

    const-string v3, "Not Found"

    const-string v4, "no doc"

    move-object/from16 v0, p0

    invoke-direct {v0, v2, v3, v4}, Lru/rci02/assistant/MainActivity;->text(ILjava/lang/String;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;

    move-result-object v2

    goto :goto_16

    .line 234
    :cond_40
    invoke-virtual {v14}, Ljava/io/File;->length()J

    move-result-wide v16

    const-wide/16 v12, 0x0

    const-wide/16 v4, 0x1

    sub-long v10, v16, v4

    .line 235
    const/4 v5, 0x0

    .line 236
    invoke-interface/range {p2 .. p2}, Landroid/webkit/WebResourceRequest;->getRequestHeaders()Ljava/util/Map;

    move-result-object v2

    invoke-interface {v2}, Ljava/util/Map;->entrySet()Ljava/util/Set;

    move-result-object v2

    invoke-interface {v2}, Ljava/util/Set;->iterator()Ljava/util/Iterator;

    move-result-object v6

    :goto_57
    invoke-interface {v6}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_79

    invoke-interface {v6}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/util/Map$Entry;

    const-string v7, "range"

    invoke-interface {v2}, Ljava/util/Map$Entry;->getKey()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Ljava/lang/String;

    invoke-virtual {v7, v4}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v4

    if-eqz v4, :cond_1b3

    invoke-interface {v2}, Ljava/util/Map$Entry;->getValue()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/lang/String;

    :goto_77
    move-object v5, v2

    goto :goto_57

    .line 237
    :cond_79
    new-instance v7, Ljava/util/HashMap;

    invoke-direct {v7}, Ljava/util/HashMap;-><init>()V

    .line 238
    const-string v2, "Accept-Ranges"

    const-string v4, "bytes"

    invoke-interface {v7, v2, v4}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 239
    const-string v2, "Cache-Control"

    const-string v4, "no-store"

    invoke-interface {v7, v2, v4}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 240
    const/16 v2, 0xc8

    .line 241
    const-string v9, "OK"

    .line 242
    if-eqz v5, :cond_1af

    const-string v4, "bytes="

    invoke-virtual {v5, v4}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v4

    if-eqz v4, :cond_1af

    .line 244
    const/4 v2, 0x6

    :try_start_9b
    invoke-virtual {v5, v2}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v2

    const-string v4, ","

    invoke-virtual {v2, v4}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v2

    const/4 v4, 0x0

    aget-object v2, v2, v4

    invoke-virtual {v2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    const-string v4, "-"

    const/4 v5, -0x1

    invoke-virtual {v2, v4, v5}, Ljava/lang/String;->split(Ljava/lang/String;I)[Ljava/lang/String;

    move-result-object v2

    .line 245
    const/4 v4, 0x0

    aget-object v4, v2, v4

    invoke-virtual {v4}, Ljava/lang/String;->length()I

    move-result v4

    if-lez v4, :cond_157

    const/4 v4, 0x0

    aget-object v4, v2, v4

    invoke-static {v4}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v12

    array-length v4, v2

    const/4 v5, 0x1

    if-le v4, v5, :cond_df

    const/4 v4, 0x1

    aget-object v4, v2, v4

    invoke-virtual {v4}, Ljava/lang/String;->length()I

    move-result v4

    if-lez v4, :cond_df

    const-wide/16 v4, 0x1

    sub-long v4, v16, v4

    const/4 v6, 0x1

    aget-object v2, v2, v6

    invoke-static {v2}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v10

    invoke-static {v4, v5, v10, v11}, Ljava/lang/Math;->min(JJ)J

    move-result-wide v10

    .line 247
    :cond_df
    :goto_df
    cmp-long v2, v12, v10

    if-gtz v2, :cond_e7

    cmp-long v2, v12, v16

    if-ltz v2, :cond_175

    .line 248
    :cond_e7
    const-string v2, "Content-Range"

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "bytes */"

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    move-wide/from16 v0, v16

    invoke-virtual {v4, v0, v1}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-interface {v7, v2, v4}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 249
    new-instance v2, Landroid/webkit/WebResourceResponse;

    const/4 v4, 0x0

    const/16 v5, 0x1a0

    const-string v6, "Range Not Satisfiable"

    new-instance v8, Ljava/io/ByteArrayInputStream;

    const/4 v10, 0x0

    new-array v10, v10, [B

    invoke-direct {v8, v10}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    invoke-direct/range {v2 .. v8}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V
    :try_end_113
    .catch Ljava/lang/NumberFormatException; {:try_start_9b .. :try_end_113} :catch_115

    goto/16 :goto_16

    .line 253
    :catch_115
    move-exception v2

    move-object v6, v9

    :goto_117
    const-wide/16 v12, 0x0

    const-wide/16 v4, 0x1

    sub-long v8, v16, v4

    const/16 v5, 0xc8

    move-wide v10, v8

    .line 255
    :goto_120
    const-string v2, "Content-Length"

    sub-long v8, v10, v12

    const-wide/16 v16, 0x1

    add-long v8, v8, v16

    invoke-static {v8, v9}, Ljava/lang/String;->valueOf(J)Ljava/lang/String;

    move-result-object v4

    invoke-interface {v7, v2, v4}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 256
    new-instance v15, Ljava/io/FileInputStream;

    invoke-direct {v15, v14}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V

    .line 257
    const-wide/16 v8, 0x0

    .line 258
    :goto_136
    cmp-long v2, v8, v12

    if-gez v2, :cond_146

    sub-long v16, v12, v8

    invoke-virtual/range {v15 .. v17}, Ljava/io/FileInputStream;->skip(J)J

    move-result-wide v16

    const-wide/16 v18, 0x0

    cmp-long v2, v16, v18

    if-gtz v2, :cond_1ac

    .line 259
    :cond_146
    new-instance v2, Landroid/webkit/WebResourceResponse;

    const/4 v4, 0x0

    new-instance v8, Lru/rci02/assistant/MainActivity$LimitedStream;

    sub-long/2addr v10, v12

    const-wide/16 v12, 0x1

    add-long/2addr v10, v12

    invoke-direct {v8, v15, v10, v11}, Lru/rci02/assistant/MainActivity$LimitedStream;-><init>(Ljava/io/InputStream;J)V

    invoke-direct/range {v2 .. v8}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V

    goto/16 :goto_16

    .line 246
    :cond_157
    :try_start_157
    array-length v4, v2

    const/4 v5, 0x1

    if-le v4, v5, :cond_df

    const/4 v4, 0x1

    aget-object v4, v2, v4

    invoke-virtual {v4}, Ljava/lang/String;->length()I

    move-result v4

    if-lez v4, :cond_df

    const-wide/16 v4, 0x0

    const/4 v6, 0x1

    aget-object v2, v2, v6

    invoke-static {v2}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v12

    sub-long v12, v16, v12

    invoke-static {v4, v5, v12, v13}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v12

    goto/16 :goto_df

    .line 251
    :cond_175
    const/16 v5, 0xce

    const-string v6, "Partial Content"
    :try_end_179
    .catch Ljava/lang/NumberFormatException; {:try_start_157 .. :try_end_179} :catch_115

    .line 252
    :try_start_179
    const-string v2, "Content-Range"

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v8, "bytes "

    invoke-virtual {v4, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, v12, v13}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v4

    const-string v8, "-"

    invoke-virtual {v4, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, v10, v11}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v4

    const-string v8, "/"

    invoke-virtual {v4, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    move-wide/from16 v0, v16

    invoke-virtual {v4, v0, v1}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-interface {v7, v2, v4}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
    :try_end_1a7
    .catch Ljava/lang/NumberFormatException; {:try_start_179 .. :try_end_1a7} :catch_1a9

    goto/16 :goto_120

    .line 253
    :catch_1a9
    move-exception v2

    goto/16 :goto_117

    .line 258
    :cond_1ac
    add-long v8, v8, v16

    goto :goto_136

    :cond_1af
    move-object v6, v9

    move v5, v2

    goto/16 :goto_120

    :cond_1b3
    move-object v2, v5

    goto/16 :goto_77
.end method

.method private startCamera(Ljava/lang/String;)V
    .registers 6

    .prologue
    .line 545
    :try_start_0
    new-instance v0, Ljava/io/File;

    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->camDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "raw.jpg"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->delete()Z

    .line 546
    const-string v0, "content://ru.rci02.assistant.docs/c/raw.jpg"

    invoke-static {v0}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v0

    .line 547
    new-instance v1, Landroid/content/Intent;

    const-string v2, "android.media.action.IMAGE_CAPTURE"

    invoke-direct {v1, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 548
    const-string v2, "output"

    invoke-virtual {v1, v2, v0}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;

    .line 549
    const/4 v2, 0x3

    invoke-virtual {v1, v2}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 550
    const-string v2, ""

    invoke-static {v2, v0}, Landroid/content/ClipData;->newRawUri(Ljava/lang/CharSequence;Landroid/net/Uri;)Landroid/content/ClipData;

    move-result-object v0

    invoke-virtual {v1, v0}, Landroid/content/Intent;->setClipData(Landroid/content/ClipData;)V

    .line 551
    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    invoke-virtual {v1, v0}, Landroid/content/Intent;->resolveActivity(Landroid/content/pm/PackageManager;)Landroid/content/ComponentName;

    move-result-object v0

    if-nez v0, :cond_3f

    const-string v0, ""

    const-string v1, "\u041d\u0430 \u0443\u0441\u0442\u0440\u043e\u0439\u0441\u0442\u0432\u0435 \u043d\u0435\u0442 \u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u044f \u043a\u0430\u043c\u0435\u0440\u044b"

    invoke-direct {p0, p1, v0, v1}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 555
    :goto_3e
    return-void

    .line 552
    :cond_3f
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->camReq:Ljava/lang/String;

    .line 553
    const/16 v0, 0x3ef

    invoke-virtual {p0, v1, v0}, Lru/rci02/assistant/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_46
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_46} :catch_47

    goto :goto_3e

    .line 554
    :catch_47
    move-exception v0

    const/4 v1, 0x0

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->camReq:Ljava/lang/String;

    const-string v1, ""

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u043a\u0430\u043c\u0435\u0440\u0443: "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, p1, v1, v0}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_3e
.end method

.method private startPhotoPick(Ljava/lang/String;)V
    .registers 6

    .prologue
    .line 560
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.GET_CONTENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 561
    const-string v1, "android.intent.category.OPENABLE"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "image/*"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 562
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->camReq:Ljava/lang/String;

    .line 563
    const/16 v1, 0x3f0

    invoke-virtual {p0, v0, v1}, Lru/rci02/assistant/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_18
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_18} :catch_19

    .line 565
    :goto_18
    return-void

    .line 564
    :catch_19
    move-exception v0

    const/4 v1, 0x0

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->camReq:Ljava/lang/String;

    const-string v1, ""

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u0432\u044b\u0431\u043e\u0440 \u0444\u043e\u0442\u043e: "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, p1, v1, v0}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_18
.end method

.method private startPick()V
    .registers 7

    .prologue
    const/4 v5, 0x1

    .line 340
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 341
    const-string v1, "android.intent.category.OPENABLE"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    .line 342
    const-string v1, "*/*"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 343
    const-string v1, "android.intent.extra.MIME_TYPES"

    const/4 v2, 0x3

    new-array v2, v2, [Ljava/lang/String;

    const/4 v3, 0x0

    const-string v4, "application/pdf"

    aput-object v4, v2, v3

    const-string v3, "image/jpeg"

    aput-object v3, v2, v5

    const/4 v3, 0x2

    const-string v4, "image/png"

    aput-object v4, v2, v3

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[Ljava/lang/String;)Landroid/content/Intent;

    .line 344
    const-string v1, "android.intent.extra.ALLOW_MULTIPLE"

    invoke-virtual {v0, v1, v5}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 346
    const/16 v1, 0x3e9

    :try_start_2f
    invoke-virtual {p0, v0, v1}, Lru/rci02/assistant/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_32
    .catch Ljava/lang/Exception; {:try_start_2f .. :try_end_32} :catch_33

    .line 350
    :goto_32
    return-void

    .line 347
    :catch_33
    move-exception v0

    .line 348
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "window.__native.onPickFail(\"\","

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u0441\u0438\u0441\u0442\u0435\u043c\u043d\u044b\u0439 \u0432\u044b\u0431\u043e\u0440 \u0444\u0430\u0439\u043b\u043e\u0432: "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ");window.__native.onPickDone()"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    goto :goto_32
.end method

.method private startPickFolder()V
    .registers 5

    .prologue
    .line 353
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.OPEN_DOCUMENT_TREE"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 354
    const/16 v1, 0xc1

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 356
    const/16 v1, 0x3ea

    :try_start_e
    invoke-virtual {p0, v0, v1}, Lru/rci02/assistant/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_11
    .catch Ljava/lang/Exception; {:try_start_e .. :try_end_11} :catch_12

    .line 360
    :goto_11
    return-void

    .line 357
    :catch_12
    move-exception v0

    .line 358
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "window.__native.onFolderPicked(\"\","

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u0432\u044b\u0431\u043e\u0440 \u043f\u0430\u043f\u043a\u0438: "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ")"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    goto :goto_11
.end method

.method private startSpeech(Ljava/lang/String;Ljava/lang/String;)V
    .registers 7

    .prologue
    .line 623
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.speech.action.RECOGNIZE_SPEECH"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 624
    const-string v1, "android.speech.extra.LANGUAGE_MODEL"

    const-string v2, "free_form"

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 625
    const-string v1, "android.speech.extra.LANGUAGE"

    if-eqz p2, :cond_18

    invoke-virtual {p2}, Ljava/lang/String;->length()I

    move-result v2

    if-nez v2, :cond_1a

    :cond_18
    const-string p2, "ru-RU"

    :cond_1a
    invoke-virtual {v0, v1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 626
    const-string v1, "android.speech.extra.PROMPT"

    const-string v2, "\u0413\u043e\u0432\u043e\u0440\u0438\u0442\u0435"

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 627
    const-string v1, "android.speech.extra.MAX_RESULTS"

    const/4 v2, 0x3

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    .line 628
    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v1

    invoke-virtual {v0, v1}, Landroid/content/Intent;->resolveActivity(Landroid/content/pm/PackageManager;)Landroid/content/ComponentName;

    move-result-object v1

    if-nez v1, :cond_3c

    const-string v0, ""

    const-string v1, "\u041d\u0430 \u0443\u0441\u0442\u0440\u043e\u0439\u0441\u0442\u0432\u0435 \u043d\u0435\u0442 \u0441\u043b\u0443\u0436\u0431\u044b \u0440\u0430\u0441\u043f\u043e\u0437\u043d\u0430\u0432\u0430\u043d\u0438\u044f \u0440\u0435\u0447\u0438"

    invoke-direct {p0, p1, v0, v1}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 632
    :goto_3b
    return-void

    .line 629
    :cond_3c
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->speechReq:Ljava/lang/String;

    .line 630
    const/16 v1, 0x3f1

    invoke-virtual {p0, v0, v1}, Lru/rci02/assistant/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_43
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_43} :catch_44

    goto :goto_3b

    .line 631
    :catch_44
    move-exception v0

    const/4 v1, 0x0

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->speechReq:Ljava/lang/String;

    const-string v1, ""

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0437\u0430\u043f\u0443\u0441\u0442\u0438\u0442\u044c \u0433\u043e\u043b\u043e\u0441\u043e\u0432\u043e\u0439 \u0432\u0432\u043e\u0434: "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, p1, v1, v0}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_3b
.end method

.method private startTextPick(Ljava/lang/String;)V
    .registers 7

    .prologue
    .line 698
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 699
    const-string v1, "android.intent.category.OPENABLE"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "*/*"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 700
    const-string v1, "android.intent.extra.MIME_TYPES"

    const/4 v2, 0x4

    new-array v2, v2, [Ljava/lang/String;

    const/4 v3, 0x0

    const-string v4, "application/json"

    aput-object v4, v2, v3

    const/4 v3, 0x1

    const-string v4, "text/plain"

    aput-object v4, v2, v3

    const/4 v3, 0x2

    const-string v4, "application/octet-stream"

    aput-object v4, v2, v3

    const/4 v3, 0x3

    const-string v4, "*/*"

    aput-object v4, v2, v3

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[Ljava/lang/String;)Landroid/content/Intent;

    .line 701
    iput-object p1, p0, Lru/rci02/assistant/MainActivity;->textReq:Ljava/lang/String;

    .line 702
    const/16 v1, 0x3ee

    invoke-virtual {p0, v0, v1}, Lru/rci02/assistant/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_34
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_34} :catch_35

    .line 704
    :goto_34
    return-void

    .line 703
    :catch_35
    move-exception v0

    const/4 v1, 0x0

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->textReq:Ljava/lang/String;

    const-string v1, ""

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u0432\u044b\u0431\u043e\u0440 \u0444\u0430\u0439\u043b\u0430: "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, p1, v1, v0}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_34
.end method

.method private text(ILjava/lang/String;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;
    .registers 11

    .prologue
    .line 185
    new-instance v0, Landroid/webkit/WebResourceResponse;

    const-string v1, "text/plain"

    const-string v2, "utf-8"

    new-instance v5, Ljava/util/HashMap;

    invoke-direct {v5}, Ljava/util/HashMap;-><init>()V

    new-instance v6, Ljava/io/ByteArrayInputStream;

    sget-object v3, Lru/rci02/assistant/MainActivity;->UTF8:Ljava/nio/charset/Charset;

    invoke-virtual {p3, v3}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v3

    invoke-direct {v6, v3}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    move v3, p1

    move-object v4, p2

    invoke-direct/range {v0 .. v6}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V

    return-object v0
.end method

.method private ttsNow(Ljava/lang/String;Ljava/lang/String;)V
    .registers 12

    .prologue
    const/16 v1, 0x1f4

    const/4 v2, 0x0

    .line 664
    :try_start_3
    new-instance v0, Ljava/util/Locale;

    if-eqz p2, :cond_d

    invoke-virtual {p2}, Ljava/lang/String;->length()I

    move-result v3

    if-nez v3, :cond_f

    :cond_d
    const-string p2, "ru"

    :cond_f
    invoke-direct {v0, p2}, Ljava/util/Locale;-><init>(Ljava/lang/String;)V

    .line 665
    iget-object v3, p0, Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;

    invoke-virtual {v3, v0}, Landroid/speech/tts/TextToSpeech;->setLanguage(Ljava/util/Locale;)I

    move-result v0

    .line 666
    const/4 v3, -0x1

    if-eq v0, v3, :cond_1e

    const/4 v3, -0x2

    if-ne v0, v3, :cond_41

    .line 667
    :cond_1e
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "try{window.__native.onTts(\'error\',"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, "\u0412 \u0441\u0438\u043d\u0442\u0435\u0437\u0430\u0442\u043e\u0440\u0435 \u0440\u0435\u0447\u0438 \u043d\u0435\u0442 \u0433\u043e\u043b\u043e\u0441\u0430 \u0434\u043b\u044f \u0440\u0443\u0441\u0441\u043a\u043e\u0433\u043e \u044f\u0437\u044b\u043a\u0430. \u0423\u0441\u0442\u0430\u043d\u043e\u0432\u0438\u0442\u0435 \u0433\u043e\u043b\u043e\u0441 \u0432 \u043d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0430\u0445 Android (\u042f\u0437\u044b\u043a \u0438 \u0432\u0432\u043e\u0434 \u2192 \u0421\u0438\u043d\u0442\u0435\u0437 \u0440\u0435\u0447\u0438)."

    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ")}catch(e){}"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    .line 691
    :goto_40
    return-void

    .line 670
    :cond_41
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;

    invoke-virtual {v0}, Landroid/speech/tts/TextToSpeech;->stop()I

    .line 671
    const/16 v0, 0xdac

    invoke-static {}, Landroid/speech/tts/TextToSpeech;->getMaxSpeechInputLength()I

    move-result v3

    add-int/lit8 v3, v3, -0x64

    invoke-static {v0, v3}, Ljava/lang/Math;->min(II)I

    move-result v0

    .line 672
    if-ge v0, v1, :cond_140

    .line 673
    :goto_54
    new-instance v4, Ljava/util/ArrayList;

    invoke-direct {v4}, Ljava/util/ArrayList;-><init>()V

    .line 674
    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    move-object v3, v0

    .line 675
    :goto_5e
    invoke-virtual {v3}, Ljava/lang/String;->length()I

    move-result v0

    if-le v0, v1, :cond_a7

    .line 676
    const-string v0, ". "

    invoke-virtual {v3, v0, v1}, Ljava/lang/String;->lastIndexOf(Ljava/lang/String;I)I

    move-result v0

    const-string v5, "\n"

    invoke-virtual {v3, v5, v1}, Ljava/lang/String;->lastIndexOf(Ljava/lang/String;I)I

    move-result v5

    const-string v6, "; "

    invoke-virtual {v3, v6, v1}, Ljava/lang/String;->lastIndexOf(Ljava/lang/String;I)I

    move-result v6

    invoke-static {v5, v6}, Ljava/lang/Math;->max(II)I

    move-result v5

    invoke-static {v0, v5}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 677
    div-int/lit8 v5, v1, 0x3

    if-ge v0, v5, :cond_88

    const/16 v0, 0x20

    invoke-virtual {v3, v0, v1}, Ljava/lang/String;->lastIndexOf(II)I

    move-result v0

    .line 678
    :cond_88
    div-int/lit8 v5, v1, 0x3

    if-ge v0, v5, :cond_8d

    move v0, v1

    .line 679
    :cond_8d
    const/4 v5, 0x0

    add-int/lit8 v6, v0, 0x1

    invoke-virtual {v3, v5, v6}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v4, v5}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    add-int/lit8 v0, v0, 0x1

    invoke-virtual {v3, v0}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    move-object v3, v0

    .line 680
    goto :goto_5e

    .line 681
    :cond_a7
    invoke-virtual {v3}, Ljava/lang/String;->length()I

    move-result v0

    if-lez v0, :cond_b0

    invoke-virtual {v4, v3}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 682
    :cond_b0
    invoke-virtual {v4}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_f6

    const-string v0, "try{window.__native.onTts(\'done\',\'\')}catch(e){}"

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    :try_end_bb
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_bb} :catch_bc

    goto :goto_40

    .line 690
    :catch_bc
    move-exception v0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "try{window.__native.onTts(\'error\',"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u041e\u0437\u0432\u0443\u0447\u043a\u0430 \u043d\u0435 \u0443\u0434\u0430\u043b\u0430\u0441\u044c: "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ")}catch(e){}"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    goto/16 :goto_40

    .line 683
    :cond_f6
    :try_start_f6
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->ttsSeq:Ljava/util/concurrent/atomic/AtomicInteger;

    invoke-virtual {v0}, Ljava/util/concurrent/atomic/AtomicInteger;->incrementAndGet()I

    move-result v0

    mul-int/lit16 v5, v0, 0x3e8

    move v3, v2

    .line 684
    :goto_ff
    invoke-virtual {v4}, Ljava/util/ArrayList;->size()I

    move-result v0

    if-ge v3, v0, :cond_139

    .line 685
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "u"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    add-int v1, v5, v3

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    .line 686
    invoke-virtual {v4}, Ljava/util/ArrayList;->size()I

    move-result v0

    add-int/lit8 v0, v0, -0x1

    if-ne v3, v0, :cond_124

    iput-object v6, p0, Lru/rci02/assistant/MainActivity;->ttsLastId:Ljava/lang/String;

    .line 687
    :cond_124
    iget-object v7, p0, Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;

    invoke-virtual {v4, v3}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/lang/CharSequence;

    if-nez v3, :cond_137

    move v1, v2

    :goto_12f
    const/4 v8, 0x0

    invoke-virtual {v7, v0, v1, v8, v6}, Landroid/speech/tts/TextToSpeech;->speak(Ljava/lang/CharSequence;ILandroid/os/Bundle;Ljava/lang/String;)I

    .line 684
    add-int/lit8 v0, v3, 0x1

    move v3, v0

    goto :goto_ff

    .line 687
    :cond_137
    const/4 v1, 0x1

    goto :goto_12f

    .line 689
    :cond_139
    const-string v0, "try{window.__native.onTts(\'start\',\'\')}catch(e){}"

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    :try_end_13e
    .catch Ljava/lang/Exception; {:try_start_f6 .. :try_end_13e} :catch_bc

    goto/16 :goto_40

    :cond_140
    move v1, v0

    goto/16 :goto_54
.end method

.method private ttsSpeak(Ljava/lang/String;Ljava/lang/String;)V
    .registers 4

    .prologue
    .line 639
    new-instance v0, Lru/rci02/assistant/MainActivity$9;

    invoke-direct {v0, p0, p1, p2}, Lru/rci02/assistant/MainActivity$9;-><init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {p0, v0}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    .line 660
    return-void
.end method

.method private ttsStop()V
    .registers 2

    .prologue
    .line 693
    new-instance v0, Lru/rci02/assistant/MainActivity$10;

    invoke-direct {v0, p0}, Lru/rci02/assistant/MainActivity$10;-><init>(Lru/rci02/assistant/MainActivity;)V

    invoke-virtual {p0, v0}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method private static wanted(Ljava/lang/String;Ljava/lang/String;)Z
    .registers 9

    .prologue
    const/4 v2, 0x1

    const/4 v1, 0x0

    .line 869
    if-nez p0, :cond_15

    const-string v0, ""

    .line 870
    :goto_6
    sget-object v4, Lru/rci02/assistant/MainActivity;->MIME_OK:[Ljava/lang/String;

    array-length v5, v4

    move v3, v1

    :goto_a
    if-ge v3, v5, :cond_1d

    aget-object v6, v4, v3

    invoke-virtual {v6, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-eqz v6, :cond_1a

    .line 871
    :goto_14
    return v2

    .line 869
    :cond_15
    invoke-virtual {p0}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v0

    goto :goto_6

    .line 870
    :cond_1a
    add-int/lit8 v3, v3, 0x1

    goto :goto_a

    .line 871
    :cond_1d
    const-string v3, ".pdf"

    invoke-virtual {v0, v3}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v3

    if-nez v3, :cond_3d

    const-string v3, ".jpg"

    invoke-virtual {v0, v3}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v3

    if-nez v3, :cond_3d

    const-string v3, ".jpeg"

    invoke-virtual {v0, v3}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v3

    if-nez v3, :cond_3d

    const-string v3, ".png"

    invoke-virtual {v0, v3}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_40

    :cond_3d
    move v0, v2

    :goto_3e
    move v2, v0

    goto :goto_14

    :cond_40
    move v0, v1

    goto :goto_3e
.end method


# virtual methods
.method protected onActivityResult(IILandroid/content/Intent;)V
    .registers 10

    .prologue
    const/16 v4, 0x3f0

    const/4 v0, 0x0

    const/4 v3, -0x1

    const/4 v1, 0x0

    .line 364
    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onActivityResult(IILandroid/content/Intent;)V

    .line 365
    const/16 v2, 0x3eb

    if-ne p1, v2, :cond_3a

    .line 366
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->pendingSave:[B

    iget-object v2, p0, Lru/rci02/assistant/MainActivity;->pendingSaveReq:Ljava/lang/String;

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->pendingSave:[B

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->pendingSaveReq:Ljava/lang/String;

    .line 367
    if-nez v2, :cond_17

    .line 480
    :cond_16
    :goto_16
    return-void

    .line 368
    :cond_17
    if-ne p2, v3, :cond_23

    if-eqz p3, :cond_23

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v1

    if-eqz v1, :cond_23

    if-nez v0, :cond_2b

    :cond_23
    const-string v0, "{\"cancel\":true}"

    const-string v1, ""

    invoke-direct {p0, v2, v0, v1}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_16

    .line 369
    :cond_2b
    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v1

    .line 370
    iget-object v3, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v4, Lru/rci02/assistant/MainActivity$5;

    invoke-direct {v4, p0, v1, v0, v2}, Lru/rci02/assistant/MainActivity$5;-><init>(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;[BLjava/lang/String;)V

    invoke-interface {v3, v4}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    goto :goto_16

    .line 383
    :cond_3a
    const/16 v2, 0x3ec

    if-ne p1, v2, :cond_65

    .line 384
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkSaveReq:Ljava/lang/String;

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->bkSaveReq:Ljava/lang/String;

    .line 385
    if-eqz v0, :cond_16

    .line 386
    if-ne p2, v3, :cond_4e

    if-eqz p3, :cond_4e

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v1

    if-nez v1, :cond_56

    :cond_4e
    const-string v1, "{\"cancel\":true}"

    const-string v2, ""

    invoke-direct {p0, v0, v1, v2}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_16

    .line 387
    :cond_56
    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v1

    .line 388
    iget-object v2, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v3, Lru/rci02/assistant/MainActivity$6;

    invoke-direct {v3, p0, v1, v0}, Lru/rci02/assistant/MainActivity$6;-><init>(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;Ljava/lang/String;)V

    invoke-interface {v2, v3}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    goto :goto_16

    .line 404
    :cond_65
    const/16 v2, 0x3ed

    if-ne p1, v2, :cond_89

    .line 405
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bkPickReq:Ljava/lang/String;

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->bkPickReq:Ljava/lang/String;

    .line 406
    if-eqz v0, :cond_16

    .line 407
    if-ne p2, v3, :cond_79

    if-eqz p3, :cond_79

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v1

    if-nez v1, :cond_81

    :cond_79
    const-string v1, "{\"cancel\":true}"

    const-string v2, ""

    invoke-direct {p0, v0, v1, v2}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_16

    .line 408
    :cond_81
    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v1

    invoke-direct {p0, v0, v1}, Lru/rci02/assistant/MainActivity;->bkOpenPicked(Ljava/lang/String;Landroid/net/Uri;)V

    goto :goto_16

    .line 411
    :cond_89
    const/16 v2, 0x3ea

    if-ne p1, v2, :cond_144

    .line 412
    if-ne p2, v3, :cond_97

    if-eqz p3, :cond_97

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v0

    if-nez v0, :cond_9e

    :cond_97
    const-string v0, "window.__native.onFolderPicked(\"\",\"cancel\")"

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    goto/16 :goto_16

    .line 413
    :cond_9e
    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v1

    .line 415
    :try_start_a2
    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    const/4 v2, 0x1

    invoke-virtual {v0, v1, v2}, Landroid/content/ContentResolver;->takePersistableUriPermission(Landroid/net/Uri;I)V
    :try_end_aa
    .catch Ljava/lang/Exception; {:try_start_a2 .. :try_end_aa} :catch_10a

    .line 419
    invoke-static {v1}, Landroid/provider/DocumentsContract;->getTreeDocumentId(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v0

    .line 421
    const/16 v2, 0x2f

    invoke-virtual {v0, v2}, Ljava/lang/String;->lastIndexOf(I)I

    move-result v2

    const/16 v3, 0x3a

    invoke-virtual {v0, v3}, Ljava/lang/String;->lastIndexOf(I)I

    move-result v3

    invoke-static {v2, v3}, Ljava/lang/Math;->max(II)I

    move-result v2

    .line 422
    if-ltz v2, :cond_ce

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v3

    add-int/lit8 v3, v3, -0x1

    if-ge v2, v3, :cond_ce

    add-int/lit8 v2, v2, 0x1

    invoke-virtual {v0, v2}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v0

    .line 424
    :cond_ce
    :try_start_ce
    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2}, Lorg/json/JSONObject;-><init>()V

    const-string v3, "uri"

    invoke-virtual {v1}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v2, v3, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "name"

    invoke-virtual {v2, v1, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 425
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "window.__native.onFolderPicked("

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v2}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ",\"\")"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    :try_end_105
    .catch Ljava/lang/Exception; {:try_start_ce .. :try_end_105} :catch_107

    goto/16 :goto_16

    .line 426
    :catch_107
    move-exception v0

    goto/16 :goto_16

    .line 416
    :catch_10a
    move-exception v0

    .line 417
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "window.__native.onFolderPicked(\"\","

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0441\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c \u0434\u043e\u0441\u0442\u0443\u043f \u043a \u043f\u0430\u043f\u043a\u0435: "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ")"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    goto/16 :goto_16

    .line 429
    :cond_144
    const/16 v2, 0x3ef

    if-eq p1, v2, :cond_14a

    if-ne p1, v4, :cond_17a

    .line 430
    :cond_14a
    iget-object v2, p0, Lru/rci02/assistant/MainActivity;->camReq:Ljava/lang/String;

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->camReq:Ljava/lang/String;

    .line 431
    if-eqz v2, :cond_16

    .line 432
    if-eq p2, v3, :cond_15b

    const-string v0, "{\"cancel\":true}"

    const-string v1, ""

    invoke-direct {p0, v2, v0, v1}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto/16 :goto_16

    .line 433
    :cond_15b
    if-ne p1, v4, :cond_175

    .line 434
    if-nez p3, :cond_16b

    move-object v0, v1

    .line 435
    :goto_160
    if-nez v0, :cond_170

    const-string v0, "{\"cancel\":true}"

    const-string v1, ""

    invoke-direct {p0, v2, v0, v1}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto/16 :goto_16

    .line 434
    :cond_16b
    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v0

    goto :goto_160

    .line 436
    :cond_170
    invoke-direct {p0, v2, v0}, Lru/rci02/assistant/MainActivity;->finishPhoto(Ljava/lang/String;Landroid/net/Uri;)V

    goto/16 :goto_16

    .line 437
    :cond_175
    invoke-direct {p0, v2, v1}, Lru/rci02/assistant/MainActivity;->finishPhoto(Ljava/lang/String;Landroid/net/Uri;)V

    goto/16 :goto_16

    .line 440
    :cond_17a
    const/16 v2, 0x3f1

    if-ne p1, v2, :cond_1fb

    .line 441
    iget-object v2, p0, Lru/rci02/assistant/MainActivity;->speechReq:Ljava/lang/String;

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->speechReq:Ljava/lang/String;

    .line 442
    if-eqz v2, :cond_16

    .line 443
    if-ne p2, v3, :cond_188

    if-nez p3, :cond_191

    :cond_188
    const-string v0, "{\"cancel\":true}"

    const-string v1, ""

    invoke-direct {p0, v2, v0, v1}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto/16 :goto_16

    .line 445
    :cond_191
    :try_start_191
    const-string v0, "android.speech.extra.RESULTS"

    invoke-virtual {p3, v0}, Landroid/content/Intent;->getStringArrayListExtra(Ljava/lang/String;)Ljava/util/ArrayList;

    move-result-object v1

    .line 446
    new-instance v3, Lorg/json/JSONObject;

    invoke-direct {v3}, Lorg/json/JSONObject;-><init>()V

    new-instance v4, Lorg/json/JSONArray;

    invoke-direct {v4}, Lorg/json/JSONArray;-><init>()V

    .line 447
    if-eqz v1, :cond_1d6

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v5

    :goto_1a7
    invoke-interface {v5}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    if-eqz v0, :cond_1d6

    invoke-interface {v5}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/lang/String;

    invoke-virtual {v4, v0}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;
    :try_end_1b6
    .catch Ljava/lang/Exception; {:try_start_191 .. :try_end_1b6} :catch_1b7

    goto :goto_1a7

    .line 450
    :catch_1b7
    move-exception v0

    const-string v1, ""

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043f\u043e\u043b\u0443\u0447\u0438\u0442\u044c \u0442\u0435\u043a\u0441\u0442: "

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v2, v1, v0}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto/16 :goto_16

    .line 448
    :cond_1d6
    :try_start_1d6
    const-string v5, "text"

    if-eqz v1, :cond_1f8

    invoke-virtual {v1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_1f8

    const/4 v0, 0x0

    invoke-virtual {v1, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    :goto_1e5
    invoke-virtual {v3, v5, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v0, "alts"

    invoke-virtual {v3, v0, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 449
    invoke-virtual {v3}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    const-string v1, ""

    invoke-direct {p0, v2, v0, v1}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto/16 :goto_16

    .line 448
    :cond_1f8
    const-string v0, ""
    :try_end_1fa
    .catch Ljava/lang/Exception; {:try_start_1d6 .. :try_end_1fa} :catch_1b7

    goto :goto_1e5

    .line 453
    :cond_1fb
    const/16 v2, 0x3ee

    if-ne p1, v2, :cond_221

    .line 454
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->textReq:Ljava/lang/String;

    iput-object v1, p0, Lru/rci02/assistant/MainActivity;->textReq:Ljava/lang/String;

    .line 455
    if-eqz v0, :cond_16

    .line 456
    if-ne p2, v3, :cond_20f

    if-eqz p3, :cond_20f

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v1

    if-nez v1, :cond_218

    :cond_20f
    const-string v1, "{\"cancel\":true}"

    const-string v2, ""

    invoke-direct {p0, v0, v1, v2}, Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto/16 :goto_16

    .line 457
    :cond_218
    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v1

    invoke-direct {p0, v0, v1}, Lru/rci02/assistant/MainActivity;->readTextUri(Ljava/lang/String;Landroid/net/Uri;)V

    goto/16 :goto_16

    .line 460
    :cond_221
    const/16 v1, 0x3e9

    if-ne p1, v1, :cond_16

    .line 461
    if-ne p2, v3, :cond_229

    if-nez p3, :cond_230

    :cond_229
    const-string v0, "window.__native.onPickCancel()"

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    goto/16 :goto_16

    .line 462
    :cond_230
    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    .line 463
    invoke-virtual {p3}, Landroid/content/Intent;->getClipData()Landroid/content/ClipData;

    move-result-object v2

    if-eqz v2, :cond_257

    :goto_23b
    invoke-virtual {p3}, Landroid/content/Intent;->getClipData()Landroid/content/ClipData;

    move-result-object v2

    invoke-virtual {v2}, Landroid/content/ClipData;->getItemCount()I

    move-result v2

    if-ge v0, v2, :cond_264

    invoke-virtual {p3}, Landroid/content/Intent;->getClipData()Landroid/content/ClipData;

    move-result-object v2

    invoke-virtual {v2, v0}, Landroid/content/ClipData;->getItemAt(I)Landroid/content/ClipData$Item;

    move-result-object v2

    invoke-virtual {v2}, Landroid/content/ClipData$Item;->getUri()Landroid/net/Uri;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    add-int/lit8 v0, v0, 0x1

    goto :goto_23b

    .line 464
    :cond_257
    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v0

    if-eqz v0, :cond_264

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v0

    invoke-virtual {v1, v0}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 465
    :cond_264
    invoke-virtual {v1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_271

    const-string v0, "window.__native.onPickCancel()"

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    goto/16 :goto_16

    .line 466
    :cond_271
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v2, Lru/rci02/assistant/MainActivity$7;

    invoke-direct {v2, p0, v1}, Lru/rci02/assistant/MainActivity$7;-><init>(Lru/rci02/assistant/MainActivity;Ljava/util/ArrayList;)V

    invoke-interface {v0, v2}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    goto/16 :goto_16
.end method

.method public onBackPressed()V
    .registers 4

    .prologue
    .line 1407
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    if-nez v0, :cond_8

    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V

    .line 1413
    :goto_7
    return-void

    .line 1408
    :cond_8
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    const-string v1, "(function(){try{return window.__native.onBack()}catch(e){return false}})()"

    new-instance v2, Lru/rci02/assistant/MainActivity$20;

    invoke-direct {v2, p0}, Lru/rci02/assistant/MainActivity$20;-><init>(Lru/rci02/assistant/MainActivity;)V

    invoke-virtual {v0, v1, v2}, Lru/rci02/assistant/MainActivity$SelWebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    goto :goto_7
.end method

.method public onConfigurationChanged(Landroid/content/res/Configuration;)V
    .registers 3

    .prologue
    .line 1417
    invoke-super {p0, p1}, Landroid/app/Activity;->onConfigurationChanged(Landroid/content/res/Configuration;)V

    .line 1418
    const-string v0, "try{RC.applyTheme()}catch(e){}"

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    .line 1419
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .registers 12

    .prologue
    const/4 v9, -0x1

    const/4 v8, 0x2

    const/4 v7, 0x1

    const/4 v1, 0x0

    .line 143
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    .line 144
    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getIntent()Landroid/content/Intent;

    move-result-object v0

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->grabShared(Landroid/content/Intent;)V

    .line 145
    :try_start_e
    invoke-direct {p0}, Lru/rci02/assistant/MainActivity;->bkDir()Ljava/io/File;

    move-result-object v0

    invoke-virtual {v0}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v2

    if-eqz v2, :cond_25

    array-length v3, v2

    move v0, v1

    :goto_1a
    if-ge v0, v3, :cond_25

    aget-object v4, v2, v0

    invoke-virtual {v4}, Ljava/io/File;->delete()Z
    :try_end_21
    .catch Ljava/lang/Exception; {:try_start_e .. :try_end_21} :catch_24

    add-int/lit8 v0, v0, 0x1

    goto :goto_1a

    :catch_24
    move-exception v0

    .line 146
    :cond_25
    new-instance v0, Lru/rci02/assistant/SecureStore;

    invoke-direct {v0, p0}, Lru/rci02/assistant/SecureStore;-><init>(Landroid/content/Context;)V

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->secure:Lru/rci02/assistant/SecureStore;

    .line 147
    new-instance v0, Landroid/widget/FrameLayout;

    invoke-direct {v0, p0}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    .line 148
    new-instance v2, Lru/rci02/assistant/MainActivity$SelWebView;

    invoke-direct {v2, p0}, Lru/rci02/assistant/MainActivity$SelWebView;-><init>(Landroid/content/Context;)V

    iput-object v2, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    .line 150
    :try_start_38
    const-class v2, Landroid/webkit/WebView;

    const-string v3, "setRendererPriorityPolicy"

    const/4 v4, 0x2

    new-array v4, v4, [Ljava/lang/Class;

    const/4 v5, 0x0

    sget-object v6, Ljava/lang/Integer;->TYPE:Ljava/lang/Class;

    aput-object v6, v4, v5

    const/4 v5, 0x1

    sget-object v6, Ljava/lang/Boolean;->TYPE:Ljava/lang/Class;

    aput-object v6, v4, v5

    invoke-virtual {v2, v3, v4}, Ljava/lang/Class;->getMethod(Ljava/lang/String;[Ljava/lang/Class;)Ljava/lang/reflect/Method;

    move-result-object v2

    iget-object v3, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    const/4 v4, 0x2

    new-array v4, v4, [Ljava/lang/Object;

    const/4 v5, 0x0

    const/4 v6, 0x2

    invoke-static {v6}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v6

    aput-object v6, v4, v5

    const/4 v5, 0x1

    sget-object v6, Ljava/lang/Boolean;->FALSE:Ljava/lang/Boolean;

    aput-object v6, v4, v5

    invoke-virtual {v2, v3, v4}, Ljava/lang/reflect/Method;->invoke(Ljava/lang/Object;[Ljava/lang/Object;)Ljava/lang/Object;
    :try_end_62
    .catch Ljava/lang/Throwable; {:try_start_38 .. :try_end_62} :catch_d8

    .line 151
    :goto_62
    iget-object v2, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    new-instance v3, Landroid/widget/FrameLayout$LayoutParams;

    invoke-direct {v3, v9, v9}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v0, v2, v3}, Landroid/widget/FrameLayout;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 152
    invoke-virtual {p0, v0}, Lru/rci02/assistant/MainActivity;->setContentView(Landroid/view/View;)V

    .line 153
    invoke-virtual {p0}, Lru/rci02/assistant/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object v0

    const/16 v2, 0x10

    invoke-virtual {v0, v2}, Landroid/view/Window;->setSoftInputMode(I)V

    .line 155
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity$SelWebView;->getSettings()Landroid/webkit/WebSettings;

    move-result-object v0

    .line 156
    invoke-virtual {v0, v7}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V

    .line 157
    invoke-virtual {v0, v7}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V

    .line 158
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V

    .line 159
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowContentAccess(Z)V

    .line 160
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowFileAccessFromFileURLs(Z)V

    .line 161
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowUniversalAccessFromFileURLs(Z)V

    .line 162
    invoke-virtual {v0, v7}, Landroid/webkit/WebSettings;->setMixedContentMode(I)V

    .line 163
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setSupportZoom(Z)V

    .line 164
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setBuiltInZoomControls(Z)V

    .line 165
    invoke-virtual {v0, v7}, Landroid/webkit/WebSettings;->setMediaPlaybackRequiresUserGesture(Z)V

    .line 166
    invoke-virtual {v0, v8}, Landroid/webkit/WebSettings;->setCacheMode(I)V

    .line 167
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    const-string v1, "#101317"

    invoke-static {v1}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I

    move-result v1

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity$SelWebView;->setBackgroundColor(I)V

    .line 168
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    invoke-virtual {v0, v8}, Lru/rci02/assistant/MainActivity$SelWebView;->setOverScrollMode(I)V

    .line 169
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    new-instance v1, Lru/rci02/assistant/MainActivity$1;

    invoke-direct {v1, p0}, Lru/rci02/assistant/MainActivity$1;-><init>(Lru/rci02/assistant/MainActivity;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity$SelWebView;->setWebChromeClient(Landroid/webkit/WebChromeClient;)V

    .line 172
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    new-instance v1, Lru/rci02/assistant/MainActivity$2;

    invoke-direct {v1, p0}, Lru/rci02/assistant/MainActivity$2;-><init>(Lru/rci02/assistant/MainActivity;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity$SelWebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V

    .line 178
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge;

    const/4 v2, 0x0

    invoke-direct {v1, p0, v2}, Lru/rci02/assistant/MainActivity$Bridge;-><init>(Lru/rci02/assistant/MainActivity;Lru/rci02/assistant/MainActivity$1;)V

    const-string v2, "Android"

    invoke-virtual {v0, v1, v2}, Lru/rci02/assistant/MainActivity$SelWebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    .line 179
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    const-string v1, "https://app.local/index.html"

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity$SelWebView;->loadUrl(Ljava/lang/String;)V

    .line 180
    return-void

    .line 150
    :catch_d8
    move-exception v2

    goto :goto_62
.end method

.method protected onDestroy()V
    .registers 4

    .prologue
    const/4 v2, 0x0

    .line 1423
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;

    invoke-interface {v0}, Ljava/util/Map;->values()Ljava/util/Collection;

    move-result-object v0

    invoke-interface {v0}, Ljava/util/Collection;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_b
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    if-eqz v0, :cond_1b

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/net/HttpURLConnection;

    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->disconnect()V

    goto :goto_b

    .line 1424
    :cond_1b
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;

    invoke-interface {v0}, Ljava/util/Map;->clear()V

    .line 1425
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->io:Ljava/util/concurrent/ExecutorService;

    invoke-interface {v0}, Ljava/util/concurrent/ExecutorService;->shutdownNow()Ljava/util/List;

    .line 1426
    :try_start_25
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;

    if-eqz v0, :cond_36

    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;

    invoke-virtual {v0}, Landroid/speech/tts/TextToSpeech;->stop()I

    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;

    invoke-virtual {v0}, Landroid/speech/tts/TextToSpeech;->shutdown()V

    const/4 v0, 0x0

    iput-object v0, p0, Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;
    :try_end_36
    .catch Ljava/lang/Throwable; {:try_start_25 .. :try_end_36} :catch_5e

    .line 1427
    :cond_36
    :goto_36
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->bgCount:Ljava/util/concurrent/atomic/AtomicInteger;

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Ljava/util/concurrent/atomic/AtomicInteger;->set(I)V

    .line 1428
    :try_start_3c
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lru/rci02/assistant/BgService;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    invoke-virtual {p0, v0}, Lru/rci02/assistant/MainActivity;->stopService(Landroid/content/Intent;)Z
    :try_end_46
    .catch Ljava/lang/Throwable; {:try_start_3c .. :try_end_46} :catch_5c

    .line 1429
    :goto_46
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    if-eqz v0, :cond_58

    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    const-string v1, "Android"

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity$SelWebView;->removeJavascriptInterface(Ljava/lang/String;)V

    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity$SelWebView;->destroy()V

    iput-object v2, p0, Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;

    .line 1430
    :cond_58
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V

    .line 1431
    return-void

    .line 1428
    :catch_5c
    move-exception v0

    goto :goto_46

    .line 1426
    :catch_5e
    move-exception v0

    goto :goto_36
.end method

.method protected onNewIntent(Landroid/content/Intent;)V
    .registers 3

    .prologue
    .line 130
    invoke-super {p0, p1}, Landroid/app/Activity;->onNewIntent(Landroid/content/Intent;)V

    .line 131
    invoke-virtual {p0, p1}, Lru/rci02/assistant/MainActivity;->setIntent(Landroid/content/Intent;)V

    .line 132
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity;->grabShared(Landroid/content/Intent;)V

    .line 133
    iget-object v0, p0, Lru/rci02/assistant/MainActivity;->sharedText:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v0

    if-lez v0, :cond_16

    const-string v0, "window.__native && window.__native.onShared && window.__native.onShared()"

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    .line 134
    :cond_16
    return-void
.end method

.method protected onPause()V
    .registers 2

    .prologue
    .line 1402
    const/4 v0, 0x0

    iput-boolean v0, p0, Lru/rci02/assistant/MainActivity;->resumed:Z

    invoke-super {p0}, Landroid/app/Activity;->onPause()V

    return-void
.end method

.method protected onResume()V
    .registers 2

    .prologue
    .line 1401
    invoke-super {p0}, Landroid/app/Activity;->onResume()V

    const/4 v0, 0x1

    iput-boolean v0, p0, Lru/rci02/assistant/MainActivity;->resumed:Z

    return-void
.end method

.method public onWindowFocusChanged(Z)V
    .registers 3

    .prologue
    .line 137
    invoke-super {p0, p1}, Landroid/app/Activity;->onWindowFocusChanged(Z)V

    .line 138
    if-eqz p1, :cond_a

    const-string v0, "window.__native && window.__native.onFocus && window.__native.onFocus()"

    invoke-direct {p0, v0}, Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V

    .line 139
    :cond_a
    return-void
.end method
