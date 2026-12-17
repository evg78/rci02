.class Lru/rci02/assistant/PrintHelper$1;
.super Ljava/lang/Object;
.source "PrintHelper.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/PrintHelper;->print(Landroid/app/Activity;Ljava/io/File;Ljava/lang/String;)Ljava/lang/String;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic val$a:Landroid/app/Activity;

.field final synthetic val$f:Ljava/io/File;

.field final synthetic val$name:Ljava/lang/String;


# direct methods
.method constructor <init>(Landroid/app/Activity;Ljava/lang/String;Ljava/io/File;)V
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 48
    iput-object p1, p0, Lru/rci02/assistant/PrintHelper$1;->val$a:Landroid/app/Activity;

    iput-object p2, p0, Lru/rci02/assistant/PrintHelper$1;->val$name:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/PrintHelper$1;->val$f:Ljava/io/File;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 8

    .prologue
    .line 50
    :try_start_0
    iget-object v0, p0, Lru/rci02/assistant/PrintHelper$1;->val$a:Landroid/app/Activity;

    const-string v1, "print"

    invoke-virtual {v0, v1}, Landroid/app/Activity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/print/PrintManager;

    .line 51
    new-instance v1, Landroid/print/PrintAttributes$Builder;

    invoke-direct {v1}, Landroid/print/PrintAttributes$Builder;-><init>()V

    const/4 v2, 0x2

    invoke-virtual {v1, v2}, Landroid/print/PrintAttributes$Builder;->setColorMode(I)Landroid/print/PrintAttributes$Builder;

    move-result-object v1

    invoke-virtual {v1}, Landroid/print/PrintAttributes$Builder;->build()Landroid/print/PrintAttributes;

    move-result-object v1

    .line 52
    iget-object v2, p0, Lru/rci02/assistant/PrintHelper$1;->val$name:Ljava/lang/String;

    invoke-static {v2}, Lru/rci02/assistant/PrintHelper;->job(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    new-instance v3, Lru/rci02/assistant/PrintHelper$FileAdapter;

    iget-object v4, p0, Lru/rci02/assistant/PrintHelper$1;->val$f:Ljava/io/File;

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    iget-object v6, p0, Lru/rci02/assistant/PrintHelper$1;->val$name:Ljava/lang/String;

    invoke-static {v6}, Lru/rci02/assistant/PrintHelper;->job(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v5

    const-string v6, ".pdf"

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v5

    invoke-direct {v3, v4, v5}, Lru/rci02/assistant/PrintHelper$FileAdapter;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v0, v2, v3, v1}, Landroid/print/PrintManager;->print(Ljava/lang/String;Landroid/print/PrintDocumentAdapter;Landroid/print/PrintAttributes;)Landroid/print/PrintJob;
    :try_end_41
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_41} :catch_42

    .line 54
    :goto_41
    return-void

    .line 53
    :catch_42
    move-exception v0

    goto :goto_41
.end method
