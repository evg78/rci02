.class public Lru/rci02/assistant/BgService;
.super Landroid/app/Service;
.source "BgService.java"


# static fields
.field static final CH:Ljava/lang/String; = "rci02_bg"

.field static final ID:I = 0x29

.field static final LIMIT_MS:J = 0x124f80L

.field static volatile lastErr:Ljava/lang/String;

.field static volatile running:Z


# instance fields
.field private final h:Landroid/os/Handler;

.field private final timeout:Ljava/lang/Runnable;

.field private wf:Landroid/net/wifi/WifiManager$WifiLock;

.field private wl:Landroid/os/PowerManager$WakeLock;


# direct methods
.method static constructor <clinit>()V
    .registers 1

    .prologue
    .line 22
    const/4 v0, 0x0

    sput-boolean v0, Lru/rci02/assistant/BgService;->running:Z

    .line 23
    const-string v0, ""

    sput-object v0, Lru/rci02/assistant/BgService;->lastErr:Ljava/lang/String;

    return-void
.end method

.method public constructor <init>()V
    .registers 3

    .prologue
    .line 18
    invoke-direct {p0}, Landroid/app/Service;-><init>()V

    .line 27
    new-instance v0, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v1

    invoke-direct {v0, v1}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    iput-object v0, p0, Lru/rci02/assistant/BgService;->h:Landroid/os/Handler;

    .line 28
    new-instance v0, Lru/rci02/assistant/BgService$1;

    invoke-direct {v0, p0}, Lru/rci02/assistant/BgService$1;-><init>(Lru/rci02/assistant/BgService;)V

    iput-object v0, p0, Lru/rci02/assistant/BgService;->timeout:Ljava/lang/Runnable;

    return-void
.end method

.method static synthetic access$000(Lru/rci02/assistant/BgService;)V
    .registers 1

    .prologue
    .line 18
    invoke-direct {p0}, Lru/rci02/assistant/BgService;->release()V

    return-void
.end method

.method private acquire()V
    .registers 5

    .prologue
    .line 58
    :try_start_0
    iget-object v0, p0, Lru/rci02/assistant/BgService;->wl:Landroid/os/PowerManager$WakeLock;

    if-nez v0, :cond_1b

    const-string v0, "power"

    invoke-virtual {p0, v0}, Lru/rci02/assistant/BgService;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/os/PowerManager;

    const/4 v1, 0x1

    const-string v2, "rci02:answer"

    invoke-virtual {v0, v1, v2}, Landroid/os/PowerManager;->newWakeLock(ILjava/lang/String;)Landroid/os/PowerManager$WakeLock;

    move-result-object v0

    iput-object v0, p0, Lru/rci02/assistant/BgService;->wl:Landroid/os/PowerManager$WakeLock;

    iget-object v0, p0, Lru/rci02/assistant/BgService;->wl:Landroid/os/PowerManager$WakeLock;

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/os/PowerManager$WakeLock;->setReferenceCounted(Z)V

    .line 59
    :cond_1b
    iget-object v0, p0, Lru/rci02/assistant/BgService;->wl:Landroid/os/PowerManager$WakeLock;

    const-wide/32 v2, 0x124f80

    invoke-virtual {v0, v2, v3}, Landroid/os/PowerManager$WakeLock;->acquire(J)V
    :try_end_23
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_23} :catch_58

    .line 62
    :goto_23
    :try_start_23
    iget-object v0, p0, Lru/rci02/assistant/BgService;->wf:Landroid/net/wifi/WifiManager$WifiLock;

    if-nez v0, :cond_44

    invoke-virtual {p0}, Lru/rci02/assistant/BgService;->getApplicationContext()Landroid/content/Context;

    move-result-object v0

    const-string v1, "wifi"

    invoke-virtual {v0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/net/wifi/WifiManager;

    if-eqz v0, :cond_44

    const/4 v1, 0x1

    const-string v2, "rci02:answer"

    invoke-virtual {v0, v1, v2}, Landroid/net/wifi/WifiManager;->createWifiLock(ILjava/lang/String;)Landroid/net/wifi/WifiManager$WifiLock;

    move-result-object v0

    iput-object v0, p0, Lru/rci02/assistant/BgService;->wf:Landroid/net/wifi/WifiManager$WifiLock;

    iget-object v0, p0, Lru/rci02/assistant/BgService;->wf:Landroid/net/wifi/WifiManager$WifiLock;

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/net/wifi/WifiManager$WifiLock;->setReferenceCounted(Z)V

    .line 63
    :cond_44
    iget-object v0, p0, Lru/rci02/assistant/BgService;->wf:Landroid/net/wifi/WifiManager$WifiLock;

    if-eqz v0, :cond_55

    iget-object v0, p0, Lru/rci02/assistant/BgService;->wf:Landroid/net/wifi/WifiManager$WifiLock;

    invoke-virtual {v0}, Landroid/net/wifi/WifiManager$WifiLock;->isHeld()Z

    move-result v0

    if-nez v0, :cond_55

    iget-object v0, p0, Lru/rci02/assistant/BgService;->wf:Landroid/net/wifi/WifiManager$WifiLock;

    invoke-virtual {v0}, Landroid/net/wifi/WifiManager$WifiLock;->acquire()V
    :try_end_55
    .catch Ljava/lang/Throwable; {:try_start_23 .. :try_end_55} :catch_56

    .line 65
    :cond_55
    :goto_55
    return-void

    .line 64
    :catch_56
    move-exception v0

    goto :goto_55

    .line 60
    :catch_58
    move-exception v0

    goto :goto_23
.end method

.method private release()V
    .registers 2

    .prologue
    .line 68
    :try_start_0
    iget-object v0, p0, Lru/rci02/assistant/BgService;->wl:Landroid/os/PowerManager$WakeLock;

    if-eqz v0, :cond_11

    iget-object v0, p0, Lru/rci02/assistant/BgService;->wl:Landroid/os/PowerManager$WakeLock;

    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->isHeld()Z

    move-result v0

    if-eqz v0, :cond_11

    iget-object v0, p0, Lru/rci02/assistant/BgService;->wl:Landroid/os/PowerManager$WakeLock;

    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->release()V
    :try_end_11
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_11} :catch_25

    .line 69
    :cond_11
    :goto_11
    :try_start_11
    iget-object v0, p0, Lru/rci02/assistant/BgService;->wf:Landroid/net/wifi/WifiManager$WifiLock;

    if-eqz v0, :cond_22

    iget-object v0, p0, Lru/rci02/assistant/BgService;->wf:Landroid/net/wifi/WifiManager$WifiLock;

    invoke-virtual {v0}, Landroid/net/wifi/WifiManager$WifiLock;->isHeld()Z

    move-result v0

    if-eqz v0, :cond_22

    iget-object v0, p0, Lru/rci02/assistant/BgService;->wf:Landroid/net/wifi/WifiManager$WifiLock;

    invoke-virtual {v0}, Landroid/net/wifi/WifiManager$WifiLock;->release()V
    :try_end_22
    .catch Ljava/lang/Throwable; {:try_start_11 .. :try_end_22} :catch_23

    .line 70
    :cond_22
    :goto_22
    return-void

    .line 69
    :catch_23
    move-exception v0

    goto :goto_22

    .line 68
    :catch_25
    move-exception v0

    goto :goto_11
.end method


# virtual methods
.method public onBind(Landroid/content/Intent;)Landroid/os/IBinder;
    .registers 3

    .prologue
    .line 30
    const/4 v0, 0x0

    return-object v0
.end method

.method public onDestroy()V
    .registers 3

    .prologue
    .line 72
    const/4 v0, 0x0

    sput-boolean v0, Lru/rci02/assistant/BgService;->running:Z

    iget-object v0, p0, Lru/rci02/assistant/BgService;->h:Landroid/os/Handler;

    iget-object v1, p0, Lru/rci02/assistant/BgService;->timeout:Ljava/lang/Runnable;

    invoke-virtual {v0, v1}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    invoke-direct {p0}, Lru/rci02/assistant/BgService;->release()V

    invoke-super {p0}, Landroid/app/Service;->onDestroy()V

    return-void
.end method

.method public onStartCommand(Landroid/content/Intent;II)I
    .registers 14

    .prologue
    const-wide/32 v8, 0x12c4b0

    const/4 v6, 0x1

    const/4 v5, 0x2

    .line 34
    if-nez p1, :cond_b

    invoke-virtual {p0}, Lru/rci02/assistant/BgService;->stopSelf()V

    .line 53
    :goto_a
    return v5

    .line 35
    :cond_b
    const-string v0, "text"

    invoke-virtual {p1, v0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 36
    if-eqz v0, :cond_19

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v1

    if-nez v1, :cond_1b

    :cond_19
    const-string v0, "\u0413\u043e\u0442\u043e\u0432\u043b\u044e \u043e\u0442\u0432\u0435\u0442 \u0418\u0418\u2026"

    .line 37
    :cond_1b
    const/4 v1, 0x0

    .line 39
    :try_start_1c
    const-string v2, "rci02_bg"

    const-string v3, "\u0420\u0430\u0431\u043e\u0442\u0430 \u0432 \u0444\u043e\u043d\u0435"

    const/4 v4, 0x2

    invoke-static {p0, v2, v3, v4}, Lru/rci02/assistant/Notif;->builder(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;I)Landroid/app/Notification$Builder;

    move-result-object v2

    .line 40
    if-eqz v2, :cond_b2

    .line 41
    invoke-virtual {p0}, Lru/rci02/assistant/BgService;->getApplicationInfo()Landroid/content/pm/ApplicationInfo;

    move-result-object v3

    iget v3, v3, Landroid/content/pm/ApplicationInfo;->icon:I

    invoke-virtual {v2, v3}, Landroid/app/Notification$Builder;->setSmallIcon(I)Landroid/app/Notification$Builder;

    move-result-object v3

    const-string v4, "RCi02: \u0438\u0434\u0451\u0442 \u0440\u0430\u0431\u043e\u0442\u0430"

    invoke-virtual {v3, v4}, Landroid/app/Notification$Builder;->setContentTitle(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    move-result-object v3

    invoke-virtual {v3, v0}, Landroid/app/Notification$Builder;->setContentText(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    move-result-object v0

    const/4 v3, 0x1

    invoke-virtual {v0, v3}, Landroid/app/Notification$Builder;->setOngoing(Z)Landroid/app/Notification$Builder;

    move-result-object v0

    invoke-static {p0}, Lru/rci02/assistant/Notif;->openApp(Landroid/content/Context;)Landroid/app/PendingIntent;

    move-result-object v3

    invoke-virtual {v0, v3}, Landroid/app/Notification$Builder;->setContentIntent(Landroid/app/PendingIntent;)Landroid/app/Notification$Builder;

    .line 42
    invoke-virtual {v2}, Landroid/app/Notification$Builder;->build()Landroid/app/Notification;
    :try_end_4a
    .catch Ljava/lang/Throwable; {:try_start_1c .. :try_end_4a} :catch_65

    move-result-object v0

    .line 47
    :goto_4b
    if-nez v0, :cond_68

    const-string v0, "\u043d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0441\u043e\u0431\u0440\u0430\u0442\u044c \u0443\u0432\u0435\u0434\u043e\u043c\u043b\u0435\u043d\u0438\u0435"

    sput-object v0, Lru/rci02/assistant/BgService;->lastErr:Ljava/lang/String;

    invoke-direct {p0}, Lru/rci02/assistant/BgService;->acquire()V

    sput-boolean v6, Lru/rci02/assistant/BgService;->running:Z

    iget-object v0, p0, Lru/rci02/assistant/BgService;->h:Landroid/os/Handler;

    iget-object v1, p0, Lru/rci02/assistant/BgService;->timeout:Ljava/lang/Runnable;

    invoke-virtual {v0, v1}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    iget-object v0, p0, Lru/rci02/assistant/BgService;->h:Landroid/os/Handler;

    iget-object v1, p0, Lru/rci02/assistant/BgService;->timeout:Ljava/lang/Runnable;

    invoke-virtual {v0, v1, v8, v9}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    goto :goto_a

    .line 44
    :catch_65
    move-exception v0

    move-object v0, v1

    goto :goto_4b

    .line 48
    :cond_68
    const/16 v1, 0x29

    :try_start_6a
    invoke-virtual {p0, v1, v0}, Lru/rci02/assistant/BgService;->startForeground(ILandroid/app/Notification;)V

    const-string v0, ""

    sput-object v0, Lru/rci02/assistant/BgService;->lastErr:Ljava/lang/String;
    :try_end_71
    .catch Ljava/lang/Throwable; {:try_start_6a .. :try_end_71} :catch_85

    .line 49
    :goto_71
    sput-boolean v6, Lru/rci02/assistant/BgService;->running:Z

    .line 50
    invoke-direct {p0}, Lru/rci02/assistant/BgService;->acquire()V

    .line 51
    iget-object v0, p0, Lru/rci02/assistant/BgService;->h:Landroid/os/Handler;

    iget-object v1, p0, Lru/rci02/assistant/BgService;->timeout:Ljava/lang/Runnable;

    invoke-virtual {v0, v1}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    .line 52
    iget-object v0, p0, Lru/rci02/assistant/BgService;->h:Landroid/os/Handler;

    iget-object v1, p0, Lru/rci02/assistant/BgService;->timeout:Ljava/lang/Runnable;

    invoke-virtual {v0, v1, v8, v9}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    goto :goto_a

    .line 48
    :catch_85
    move-exception v0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "startForeground: "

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

    goto :goto_71

    :cond_b2
    move-object v0, v1

    goto :goto_4b
.end method
