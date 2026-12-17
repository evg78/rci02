.class Lru/rci02/assistant/MainActivity$1;
.super Landroid/webkit/WebChromeClient;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->onCreate(Landroid/os/Bundle;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;)V
    .registers 2

    .prologue
    .line 169
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$1;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-direct {p0}, Landroid/webkit/WebChromeClient;-><init>()V

    return-void
.end method


# virtual methods
.method public onConsoleMessage(Landroid/webkit/ConsoleMessage;)Z
    .registers 3

    .prologue
    .line 170
    const/4 v0, 0x1

    return v0
.end method
